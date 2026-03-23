"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = MainTabs;
var bottom_tabs_1 = require("@react-navigation/bottom-tabs");
var vector_icons_1 = require("@expo/vector-icons");
var HomeScreen_1 = require("../screens/HomeScreen");
var BookmarkScreen_1 = require("../screens/BookmarkScreen");
var ProfileScreen_1 = require("../screens/ProfileScreen");
var Tab = (0, bottom_tabs_1.createBottomTabNavigator)();
function MainTabs() {
    return (<Tab.Navigator screenOptions={function (_a) {
            var route = _a.route;
            return ({
                headerShown: false,
                tabBarShowLabel: true,
                tabBarActiveTintColor: "#16A34A",
                tabBarInactiveTintColor: "#9CA3AF",
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: "700",
                    marginBottom: 6,
                },
                tabBarStyle: {
                    position: "absolute",
                    left: 16,
                    right: 16,
                    bottom: 16,
                    height: 76,
                    borderRadius: 24,
                    backgroundColor: "#FFFFFF",
                    borderTopWidth: 0,
                    paddingTop: 10,
                    paddingBottom: 8,
                    elevation: 10,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 10 },
                    shadowOpacity: 0.08,
                    shadowRadius: 14,
                },
                tabBarIcon: function (_a) {
                    var color = _a.color, focused = _a.focused;
                    var iconName = "ellipse";
                    if (route.name === "Home") {
                        iconName = focused ? "home" : "home-outline";
                    }
                    else if (route.name === "Bookmark") {
                        iconName = focused ? "bookmark" : "bookmark-outline";
                    }
                    else if (route.name === "Profile") {
                        iconName = focused ? "person" : "person-outline";
                    }
                    return <vector_icons_1.Ionicons name={iconName} size={22} color={color}/>;
                },
            });
        }}>
      <Tab.Screen name="Home" component={HomeScreen_1.default} options={{ tabBarLabel: "Home" }}/>
      <Tab.Screen name="Bookmark" component={BookmarkScreen_1.default} options={{ tabBarLabel: "Saved" }}/>
      <Tab.Screen name="Profile" component={ProfileScreen_1.default} options={{ tabBarLabel: "Profile" }}/>
    </Tab.Navigator>);
}
