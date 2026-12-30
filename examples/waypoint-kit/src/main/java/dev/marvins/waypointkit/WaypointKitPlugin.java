package dev.marvins.waypointkit;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.TreeSet;
import java.util.logging.Level;
import org.bukkit.Bukkit;
import org.bukkit.ChatColor;
import org.bukkit.Location;
import org.bukkit.World;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.PluginCommand;
import org.bukkit.command.TabCompleter;
import org.bukkit.configuration.ConfigurationSection;
import org.bukkit.configuration.file.YamlConfiguration;
import org.bukkit.entity.Player;
import org.bukkit.plugin.java.JavaPlugin;
import org.bukkit.util.StringUtil;

public final class WaypointKitPlugin extends JavaPlugin implements CommandExecutor, TabCompleter {
    private static final String USE_PERMISSION = "waypointkit.use";
    private static final String MANAGE_PERMISSION = "waypointkit.manage";
    private static final String WAYPOINTS_KEY = "waypoints";

    private File waypointFile;
    private YamlConfiguration waypointData;

    @Override
    public void onEnable() {
        waypointFile = new File(getDataFolder(), "waypoints.yml");
        waypointData = YamlConfiguration.loadConfiguration(waypointFile);
        PluginCommand waypointCommand = getCommand("waypoint");
        if (waypointCommand == null) {
            throw new IllegalStateException("The waypoint command is missing from plugin.yml");
        }
        waypointCommand.setExecutor(this);
        waypointCommand.setTabCompleter(this);
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!sender.hasPermission(USE_PERMISSION)) {
            sender.sendMessage(error("You do not have permission to use waypoints."));
            return true;
        }
        if (args.length == 0) {
            sendUsage(sender);
            return true;
        }

        return switch (args[0].toLowerCase(Locale.ROOT)) {
            case "set" -> setWaypoint(sender, args);
            case "tp" -> teleportToWaypoint(sender, args);
            case "list" -> listWaypoints(sender, args);
            case "delete" -> deleteWaypoint(sender, args);
            default -> {
                sendUsage(sender);
                yield true;
            }
        };
    }

    private boolean setWaypoint(CommandSender sender, String[] args) {
        if (!sender.hasPermission(MANAGE_PERMISSION)) {
            sender.sendMessage(error("You do not have permission to create waypoints."));
            return true;
        }
        if (args.length != 2 || !isValidName(args[1])) {
            sender.sendMessage(error("Use /waypoint set <name> (1-24 letters, numbers, _ or -)."));
            return true;
        }
        if (!(sender instanceof Player player)) {
            sender.sendMessage(error("Only a player can set a waypoint."));
            return true;
        }

        String name = normalize(args[1]);
        Location location = player.getLocation();
        String path = waypointPath(name);
        waypointData.set(path + ".world", location.getWorld().getName());
        waypointData.set(path + ".x", location.getX());
        waypointData.set(path + ".y", location.getY());
        waypointData.set(path + ".z", location.getZ());
        waypointData.set(path + ".yaw", location.getYaw());
        waypointData.set(path + ".pitch", location.getPitch());

        if (saveWaypointData(sender)) {
            sender.sendMessage(success("Waypoint '" + name + "' saved."));
        }
        return true;
    }

    private boolean teleportToWaypoint(CommandSender sender, String[] args) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage(error("Only a player can teleport to a waypoint."));
            return true;
        }
        if (args.length != 2 || !isValidName(args[1])) {
            sender.sendMessage(error("Use /waypoint tp <name> (1-24 letters, numbers, _ or -)."));
            return true;
        }

        String name = normalize(args[1]);
        String path = waypointPath(name);
        if (!waypointData.isConfigurationSection(path)) {
            sender.sendMessage(error("Waypoint '" + name + "' does not exist."));
            return true;
        }

        String worldName = waypointData.getString(path + ".world");
        World world = worldName == null ? null : Bukkit.getWorld(worldName);
        if (world == null) {
            sender.sendMessage(error("The world for waypoint '" + name + "' is not loaded."));
            return true;
        }

        Location destination = new Location(
                world,
                waypointData.getDouble(path + ".x"),
                waypointData.getDouble(path + ".y"),
                waypointData.getDouble(path + ".z"),
                (float) waypointData.getDouble(path + ".yaw"),
                (float) waypointData.getDouble(path + ".pitch"));
        if (player.teleport(destination)) {
            sender.sendMessage(success("Teleported to '" + name + "'."));
        } else {
            sender.sendMessage(error("Teleport to '" + name + "' was cancelled."));
        }
        return true;
    }

    private boolean listWaypoints(CommandSender sender, String[] args) {
        if (args.length != 1) {
            sender.sendMessage(error("Use /waypoint list."));
            return true;
        }

        ConfigurationSection section = waypointData.getConfigurationSection(WAYPOINTS_KEY);
        if (section == null || section.getKeys(false).isEmpty()) {
            sender.sendMessage(ChatColor.YELLOW + "No waypoints have been saved yet.");
            return true;
        }
        sender.sendMessage(ChatColor.GREEN + "Waypoints: "
                + ChatColor.WHITE + String.join(", ", new TreeSet<>(section.getKeys(false))));
        return true;
    }

    private boolean deleteWaypoint(CommandSender sender, String[] args) {
        if (!sender.hasPermission(MANAGE_PERMISSION)) {
            sender.sendMessage(error("You do not have permission to delete waypoints."));
            return true;
        }
        if (args.length != 2 || !isValidName(args[1])) {
            sender.sendMessage(error("Use /waypoint delete <name>."));
            return true;
        }

        String name = normalize(args[1]);
        String path = waypointPath(name);
        if (!waypointData.isConfigurationSection(path)) {
            sender.sendMessage(error("Waypoint '" + name + "' does not exist."));
            return true;
        }
        waypointData.set(path, null);
        if (saveWaypointData(sender)) {
            sender.sendMessage(success("Waypoint '" + name + "' deleted."));
        }
        return true;
    }

    private boolean saveWaypointData(CommandSender sender) {
        try {
            waypointData.save(waypointFile);
            return true;
        } catch (IOException exception) {
            getLogger().log(Level.SEVERE, "Could not save waypoint data.", exception);
            sender.sendMessage(error("Waypoint data could not be saved. Check the server log."));
            return false;
        }
    }

    @Override
    public List<String> onTabComplete(
            CommandSender sender, Command command, String alias, String[] args) {
        List<String> options = new ArrayList<>();
        if (args.length == 1) {
            options.add("tp");
            options.add("list");
            if (sender.hasPermission(MANAGE_PERMISSION)) {
                options.add("set");
                options.add("delete");
            }
        } else if (args.length == 2
                && (args[0].equalsIgnoreCase("tp")
                        || (args[0].equalsIgnoreCase("delete")
                                && sender.hasPermission(MANAGE_PERMISSION)))) {
            ConfigurationSection section = waypointData.getConfigurationSection(WAYPOINTS_KEY);
            if (section != null) {
                options.addAll(section.getKeys(false));
            }
        }
        return StringUtil.copyPartialMatches(args[args.length - 1], options, new ArrayList<>());
    }

    private static boolean isValidName(String name) {
        return name.matches("[A-Za-z0-9_-]{1,24}");
    }

    private static String normalize(String name) {
        return name.toLowerCase(Locale.ROOT);
    }

    private static String waypointPath(String name) {
        return WAYPOINTS_KEY + "." + name;
    }

    private static String success(String message) {
        return ChatColor.GREEN + message;
    }

    private static String error(String message) {
        return ChatColor.RED + message;
    }

    private static void sendUsage(CommandSender sender) {
        sender.sendMessage(ChatColor.GRAY + "Usage: /waypoint <set|tp|list|delete> [name]");
    }
}
