package com.codebybrigido.gunmunch;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.AuthenticationResult;
import com.google.android.gms.games.GamesSignInClient;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.SnapshotsClient;
import com.google.android.gms.games.snapshot.Snapshot;
import com.google.android.gms.games.snapshot.SnapshotMetadataChange;
import com.google.android.gms.tasks.Task;
import java.nio.charset.StandardCharsets;

/**
 * Google Play Games Services v2 for the web game: sign-in, the player's name,
 * and one Saved Game slot that holds the whole save as JSON. The SDK signs the
 * player in automatically at launch (when they use Play Games); signIn() is the
 * manual retry from the profile screen.
 */
@CapacitorPlugin(name = "PlayGames")
public class PlayGamesPlugin extends Plugin {

    /** One slot for the whole save. */
    private static final String SLOT = "gunmunch-save";
    private static final int MAX_CONFLICT_RETRIES = 3;

    @PluginMethod
    public void status(PluginCall call) {
        GamesSignInClient client = PlayGames.getGamesSignInClient(getActivity());
        client.isAuthenticated().addOnCompleteListener(t -> answer(call, t));
    }

    @PluginMethod
    public void signIn(PluginCall call) {
        GamesSignInClient client = PlayGames.getGamesSignInClient(getActivity());
        client.signIn().addOnCompleteListener(t -> answer(call, t));
    }

    private void answer(PluginCall call, Task<AuthenticationResult> t) {
        boolean ok = t.isSuccessful() && t.getResult() != null && t.getResult().isAuthenticated();
        JSObject out = new JSObject();
        out.put("authenticated", ok);
        if (!ok) {
            call.resolve(out);
            return;
        }
        PlayGames.getPlayersClient(getActivity()).getCurrentPlayer().addOnCompleteListener(p -> {
            if (p.isSuccessful() && p.getResult() != null) {
                out.put("playerId", p.getResult().getPlayerId());
                out.put("displayName", p.getResult().getDisplayName());
            }
            call.resolve(out);
        });
    }

    /** Reads the save slot: { data: string } or { data: null } when empty. */
    @PluginMethod
    public void load(PluginCall call) {
        open(call, 0, snapshot -> {
            SnapshotsClient snaps = PlayGames.getSnapshotsClient(getActivity());
            try {
                byte[] bytes = snapshot.getSnapshotContents().readFully();
                JSObject out = new JSObject();
                out.put("data", bytes == null || bytes.length == 0 ? null : new String(bytes, StandardCharsets.UTF_8));
                call.resolve(out);
            } catch (Exception e) {
                call.reject("read failed", e);
            } finally {
                snaps.discardAndClose(snapshot);
            }
        });
    }

    /** Writes the save slot: { data: string, description?: string }. */
    @PluginMethod
    public void save(PluginCall call) {
        String data = call.getString("data");
        if (data == null) {
            call.reject("missing data");
            return;
        }
        String description = call.getString("description", "Gunmunch");
        open(call, 0, snapshot -> {
            SnapshotsClient snaps = PlayGames.getSnapshotsClient(getActivity());
            snapshot.getSnapshotContents().writeBytes(data.getBytes(StandardCharsets.UTF_8));
            SnapshotMetadataChange change = new SnapshotMetadataChange.Builder().setDescription(description).build();
            snaps.commitAndClose(snapshot, change).addOnCompleteListener(t -> {
                if (t.isSuccessful()) call.resolve();
                else call.reject("commit failed", t.getException());
            });
        });
    }

    private interface WithSnapshot {
        void run(Snapshot snapshot);
    }

    /** Opens the slot; a conflict keeps the most recently modified copy. */
    private void open(PluginCall call, int attempt, WithSnapshot then) {
        SnapshotsClient snaps = PlayGames.getSnapshotsClient(getActivity());
        snaps.open(SLOT, true, SnapshotsClient.RESOLUTION_POLICY_MOST_RECENTLY_MODIFIED).addOnCompleteListener(t -> {
            if (!t.isSuccessful() || t.getResult() == null) {
                call.reject("open failed", t.getException());
                return;
            }
            SnapshotsClient.DataOrConflict<Snapshot> r = t.getResult();
            if (!r.isConflict()) {
                then.run(r.getData());
                return;
            }
            if (attempt >= MAX_CONFLICT_RETRIES) {
                call.reject("unresolved conflict");
                return;
            }
            SnapshotsClient.SnapshotConflict c = r.getConflict();
            Snapshot newest = c.getSnapshot().getMetadata().getLastModifiedTimestamp()
                >= c.getConflictingSnapshot().getMetadata().getLastModifiedTimestamp()
                ? c.getSnapshot()
                : c.getConflictingSnapshot();
            snaps.resolveConflict(c.getConflictId(), newest).addOnCompleteListener(x -> open(call, attempt + 1, then));
        });
    }

    @PluginMethod
    public void unlockAchievement(PluginCall call) {
        String id = call.getString("id");
        if (id != null) PlayGames.getAchievementsClient(getActivity()).unlock(id);
        call.resolve();
    }

    @PluginMethod
    public void submitScore(PluginCall call) {
        String id = call.getString("id");
        Long score = call.getLong("score");
        if (id != null && score != null) PlayGames.getLeaderboardsClient(getActivity()).submitScore(id, score);
        call.resolve();
    }

    @PluginMethod
    public void showAchievements(PluginCall call) {
        PlayGames.getAchievementsClient(getActivity()).getAchievementsIntent().addOnSuccessListener(i -> getActivity().startActivityForResult(i, 9001));
        call.resolve();
    }

    @PluginMethod
    public void showLeaderboard(PluginCall call) {
        String id = call.getString("id");
        if (id == null) {
            call.reject("missing id");
            return;
        }
        PlayGames.getLeaderboardsClient(getActivity()).getLeaderboardIntent(id).addOnSuccessListener(i -> getActivity().startActivityForResult(i, 9002));
        call.resolve();
    }
}
