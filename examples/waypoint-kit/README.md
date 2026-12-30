# WaypointKit

WaypointKit is a self-initiated Minecraft plugin demonstration by MARVINS. It is not a commissioned client project.

Players can list saved waypoints and teleport to them. Operators can save their current location as a shared waypoint or delete an existing one. Waypoints are stored in `plugins/WaypointKit/waypoints.yml`.

## Features

- `/waypoint set <name>` saves the player's current world, position, and rotation.
- `/waypoint tp <name>` teleports a player to a saved location.
- `/waypoint list` shows saved waypoint names.
- `/waypoint delete <name>` removes a saved waypoint.
- `/wp` is an alias.
- Tab completion suggests available commands and waypoint names.
- Names are case-insensitive and limited to 24 letters, numbers, underscores, or hyphens.
- Waypoint creation and deletion require `waypointkit.manage` (operators by default); use requires `waypointkit.use`.

## Build

Requirements: JDK 21 or newer and Maven 3.9+.

From this directory:

```sh
mvn package
```

Copy `target/WaypointKit-1.0.0.jar` into the server's `plugins` directory and start the server. The Paper API is marked `provided`; Paper supplies it at runtime. The project targets Paper 1.21.4 with the Java 21 API.

This source was not tested on a live Minecraft server. Build success verifies compilation, not runtime behavior or compatibility with other versions.

## Permissions

| Permission | Default | Purpose |
| --- | --- | --- |
| `waypointkit.use` | Everyone | Use the command and teleport |
| `waypointkit.manage` | Operators | Set and delete shared waypoints |

This plugin is a focused example. It intentionally does not claim external integrations, performance results, or client use.
