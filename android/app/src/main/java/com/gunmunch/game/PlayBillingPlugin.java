package com.gunmunch.game;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONException;

/**
 * Google Play Billing for the gem packs (one-time, consumable products).
 *
 * The web layer asks for the products (to show Play's localized prices), starts a purchase,
 * grants the pack once Play reports the purchase as PURCHASED, then consumes it so it can be
 * bought again. Purchases that finish later (pending payments) or that were not consumed
 * (the app closed mid-way) are reported by `pending()` and the "purchases" event.
 */
@CapacitorPlugin(name = "PlayBilling")
public class PlayBillingPlugin extends Plugin {

    private BillingClient client;
    private final Map<String, ProductDetails> details = new HashMap<>();
    /** The purchase started by `buy`, answered by the purchases listener. */
    private PluginCall buyCall;

    @Override
    public void load() {
        client = BillingClient.newBuilder(getContext())
            .setListener(this::onPurchasesUpdated)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    @Override
    protected void handleOnDestroy() {
        if (client != null) client.endConnection();
    }

    /** Runs `then` once connected to Play, or rejects `call`. */
    private void connected(PluginCall call, Runnable then) {
        if (client.isReady()) {
            then.run();
            return;
        }
        client.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult result) {
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) then.run();
                else call.reject("Billing unavailable: " + result.getDebugMessage(), String.valueOf(result.getResponseCode()));
            }

            @Override
            public void onBillingServiceDisconnected() {
                // enableAutoServiceReconnection reconnects on the next request.
            }
        });
    }

    /** { ids: string[] } → { products: [{ id, price }] } with Play's formatted local price. */
    @PluginMethod
    public void products(PluginCall call) {
        List<String> ids;
        try {
            ids = call.getArray("ids", new JSArray()).toList();
        } catch (JSONException e) {
            call.reject("Bad product ids");
            return;
        }
        connected(call, () -> {
            List<QueryProductDetailsParams.Product> list = new ArrayList<>();
            for (String id : ids) {
                list.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
            }
            if (list.isEmpty()) {
                call.resolve(withArray("products", new JSArray()));
                return;
            }
            QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder().setProductList(list).build();
            client.queryProductDetailsAsync(params, (result, found) -> {
                if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    call.reject("Could not load products: " + result.getDebugMessage(), String.valueOf(result.getResponseCode()));
                    return;
                }
                JSArray out = new JSArray();
                for (ProductDetails d : found.getProductDetailsList()) {
                    ProductDetails.OneTimePurchaseOfferDetails offer = d.getOneTimePurchaseOfferDetails();
                    if (offer == null) continue;
                    details.put(d.getProductId(), d);
                    JSObject p = new JSObject();
                    p.put("id", d.getProductId());
                    p.put("price", offer.getFormattedPrice());
                    out.put(p);
                }
                call.resolve(withArray("products", out));
            });
        });
    }

    /**
     * { id } → { status: 'purchased' | 'pending' | 'cancelled', purchases }. The product must have
     * been loaded with `products` first.
     */
    @PluginMethod
    public void buy(PluginCall call) {
        String id = call.getString("id", "");
        ProductDetails d = details.get(id);
        if (d == null) {
            call.reject("Unknown product: " + id);
            return;
        }
        if (buyCall != null) {
            call.reject("A purchase is already in progress");
            return;
        }
        connected(call, () -> {
            BillingFlowParams params = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(List.of(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build()))
                .build();
            call.setKeepAlive(true);
            buyCall = call;
            getActivity().runOnUiThread(() -> {
                BillingResult result = client.launchBillingFlow(getActivity(), params);
                if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    finishBuy(null, result);
                }
            });
        });
    }

    /** { purchases }: purchases Play has confirmed that were not consumed yet. */
    @PluginMethod
    public void pending(PluginCall call) {
        connected(call, () -> {
            QueryPurchasesParams params = QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build();
            client.queryPurchasesAsync(params, (result, purchases) -> {
                if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    call.reject("Could not load purchases: " + result.getDebugMessage(), String.valueOf(result.getResponseCode()));
                    return;
                }
                call.resolve(withArray("purchases", toJs(purchases)));
            });
        });
    }

    /** { token }: consumes a delivered purchase so the product can be bought again. */
    @PluginMethod
    public void consume(PluginCall call) {
        String token = call.getString("token", "");
        connected(call, () -> {
            ConsumeParams params = ConsumeParams.newBuilder().setPurchaseToken(token).build();
            client.consumeAsync(params, (result, t) -> {
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) call.resolve();
                else call.reject("Could not consume: " + result.getDebugMessage(), String.valueOf(result.getResponseCode()));
            });
        });
    }

    private void onPurchasesUpdated(BillingResult result, List<Purchase> purchases) {
        if (buyCall != null) {
            finishBuy(purchases, result);
        } else if (purchases != null) {
            // A pending payment completed while no purchase flow was open.
            notifyListeners("purchases", withArray("purchases", toJs(purchases)));
        }
    }

    private void finishBuy(List<Purchase> purchases, BillingResult result) {
        PluginCall call = buyCall;
        buyCall = null;
        if (call == null) return;
        call.setKeepAlive(false);
        int code = result.getResponseCode();
        JSObject out = withArray("purchases", toJs(purchases));
        if (code == BillingClient.BillingResponseCode.OK) {
            boolean done = false;
            if (purchases != null) {
                for (Purchase p : purchases) {
                    if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) done = true;
                }
            }
            out.put("status", done ? "purchased" : "pending");
            call.resolve(out);
        } else if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            out.put("status", "cancelled");
            call.resolve(out);
        } else if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            // Bought earlier but never consumed: the web layer delivers it through `pending`.
            out.put("status", "owned");
            call.resolve(out);
        } else {
            call.reject("Purchase failed: " + result.getDebugMessage(), String.valueOf(code));
        }
    }

    /** Only PURCHASED purchases: pending payments are delivered when they complete. */
    private static JSArray toJs(List<Purchase> purchases) {
        JSArray out = new JSArray();
        if (purchases == null) return out;
        for (Purchase p : purchases) {
            if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
            JSObject o = new JSObject();
            o.put("token", p.getPurchaseToken());
            o.put("orderId", p.getOrderId());
            o.put("products", new JSArray(p.getProducts()));
            o.put("quantity", p.getQuantity());
            out.put(o);
        }
        return out;
    }

    private static JSObject withArray(String key, JSArray value) {
        JSObject o = new JSObject();
        o.put(key, value);
        return o;
    }
}
