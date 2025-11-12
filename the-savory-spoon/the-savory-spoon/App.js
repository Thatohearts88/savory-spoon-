import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  Button,
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
} from "react-native";

/*
  Snack-ready single-file app.
  - Navigation implemented via simple `screen` state: 'home' | 'add' | 'filter'
  - Inline add form on Home (Phase C)
  - Separate Add Item screen (Phase D)
  - Filter screen shows filtered results
  - No external libraries (works on Expo Web)
*/

const COURSES = ["Starters", "Mains", "Desserts"];
const ICONS = { Starters: "🥗", Mains: "🍝", Desserts: "🍰" };
const IMAGES = {
  Starters: "https://i.ibb.co/y5z4m7T/starter.jpg",
  Mains: "https://i.ibb.co/svr4pJn/mains.jpg",
  Desserts: "https://i.ibb.co/ZdZP4kR/dessert.jpg",
};

export default function App() {
  // navigation: 'home' | 'add' | 'filter'
  const [screen, setScreen] = useState("home");

  // master menu array
  const [menu, setMenu] = useState([
    // pre-populated sample items (you can remove these)
    // { id: '1', dish: 'Tomato Soup', description: 'Warm & creamy', course: 'Starters', price: 45, image: IMAGES.Starters },
  ]);

  // shared UI states for inline form (Home) — Phase C
  const [dish, setDish] = useState("");
  const [description, setDescription] = useState("");
  const [course, setCourse] = useState("Starters");
  const [price, setPrice] = useState("");

  // modal for course selection (works across web & mobile)
  const [modalVisible, setModalVisible] = useState(false);

  // states for Add screen (Phase D separate screen)
  const [addDish, setAddDish] = useState("");
  const [addDesc, setAddDesc] = useState("");
  const [addCourse, setAddCourse] = useState("Starters");
  const [addPrice, setAddPrice] = useState("");

  // filter selection
  const [filterCourse, setFilterCourse] = useState("Starters");

  // Add item (used by both inline and Add screen)
  function handleAddItem(item) {
    // item: { dish, description, course, price }
    if (!item.dish || item.dish.trim() === "" || !item.price || Number(item.price) <= 0) {
      Alert.alert("Validation", "Please enter a valid dish name and a price greater than 0.");
      return false;
    }
    const newItem = {
      id: Date.now().toString(),
      dish: item.dish.trim(),
      description: item.description ? item.description.trim() : "",
      course: item.course,
      price: Number(item.price),
      image: IMAGES[item.course] || IMAGES.Starters,
    };
    setMenu((prev) => [newItem, ...prev]);
    return true;
  }

  // remove item
  function removeItem(id) {
    setMenu((prev) => prev.filter((i) => i.id !== id));
  }

  // reset full menu (asks confirmation)
  function resetMenu() {
    Alert.alert("Confirm", "Clear all menu items?", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: () => setMenu([]) },
    ]);
  }

  // averages
  const averages = useMemo(() => {
    const map = { Starters: { sum: 0, count: 0 }, Mains: { sum: 0, count: 0 }, Desserts: { sum: 0, count: 0 } };
    menu.forEach((i) => {
      if (map[i.course]) {
        map[i.course].sum += i.price;
        map[i.course].count += 1;
      }
    });
    return {
      Starters: map.Starters.count ? (map.Starters.sum / map.Starters.count).toFixed(2) : "0.00",
      Mains: map.Mains.count ? (map.Mains.sum / map.Mains.count).toFixed(2) : "0.00",
      Desserts: map.Desserts.count ? (map.Desserts.sum / map.Desserts.count).toFixed(2) : "0.00",
    };
  }, [menu]);

  // filtered items for Filter screen
  const filteredItems = useMemo(() => menu.filter((m) => m.course === filterCourse), [menu, filterCourse]);

  // small UI helpers to clear inline form
  function clearInlineFields() {
    setDish("");
    setDescription("");
    setCourse("Starters");
    setPrice("");
  }

  // small UI helpers to clear add screen fields
  function clearAddFields() {
    setAddDish("");
    setAddDesc("");
    setAddCourse("Starters");
    setAddPrice("");
  }

  // ---------- UI: three screens rendered conditionally ----------
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.header}>
        <Text style={styles.appTitle}>The Savory Spoon</Text>
        <Text style={styles.appSubtitle}>Menu Manager — Phase D (Expo Web)</Text>
      </View>

      {/* navigation bar */}
      <View style={styles.navRow}>
        <TouchableOpacity style={[styles.navBtn, screen === "home" && styles.navActive]} onPress={() => setScreen("home")}>
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navBtn, screen === "add" && styles.navActive]} onPress={() => setScreen("add")}>
          <Text style={styles.navText}>Add Item</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navBtn, screen === "filter" && styles.navActive]} onPress={() => setScreen("filter")}>
          <Text style={styles.navText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {screen === "home" && (
        // HOME SCREEN (Phase C + D summary) — includes inline add form
        <ScrollView contentContainerStyle={styles.screenContainer}>
          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>{ICONS.Starters}</Text>
              <Text style={styles.statLabel}>Starters</Text>
              <Text style={styles.statValue}>R{averages.Starters}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>{ICONS.Mains}</Text>
              <Text style={styles.statLabel}>Mains</Text>
              <Text style={styles.statValue}>R{averages.Mains}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>{ICONS.Desserts}</Text>
              <Text style={styles.statLabel}>Desserts</Text>
              <Text style={styles.statValue}>R{averages.Desserts}</Text>
            </View>
          </View>

          {/* INLINE ADD FORM (Phase C requirement) */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Add (Quick)</Text>
            <TextInput style={styles.input} placeholder="Dish name" value={dish} onChangeText={setDish} />
            <TextInput style={styles.input} placeholder="Short description" value={description} onChangeText={setDescription} />
            <TouchableOpacity style={styles.dropdown} onPress={() => setModalVisible(true)}>
              <Text style={styles.dropdownText}>
                {ICONS[course]} {course}
              </Text>
            </TouchableOpacity>
            <TextInput style={styles.input} placeholder="Price (R)" keyboardType="numeric" value={price} onChangeText={setPrice} />
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 10 }}>
              <TouchableOpacity
                style={[styles.primaryBtn, { flex: 0.48 }]}
                onPress={() => {
                  const ok = handleAddItem({ dish, description, course, price });
                  if (ok) clearInlineFields();
                }}
              >
                <Text style={styles.primaryText}>Add</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.ghostBtn, { flex: 0.48 }]} onPress={clearInlineFields}>
                <Text style={styles.ghostText}>Reset</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* list of menu items */}
          <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Current Menu (Total: {menu.length})</Text>

          <FlatList
            data={menu}
            keyExtractor={(i) => i.id}
            ListEmptyComponent={<Text style={styles.empty}>No menu items yet — add a dish to begin.</Text>}
            contentContainerStyle={{ paddingBottom: 120 }}
            renderItem={({ item }) => (
              <View style={styles.menuRow}>
                <Image source={{ uri: item.image }} style={styles.thumb} />
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.menuTitle}>
                    {ICONS[item.course]} {item.dish} <Text style={styles.courseTag}>{item.course}</Text>
                  </Text>
                  {item.description ? <Text style={styles.menuDesc}>{item.description}</Text> : null}
                  <Text style={styles.menuPrice}>R{item.price.toFixed(2)}</Text>
                </View>
                <TouchableOpacity style={styles.remove} onPress={() => removeItem(item.id)}>
                  <Text style={{ color: "white", fontWeight: "700" }}>Remove</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </ScrollView>
      )}

      {screen === "add" && (
        // SEPARATE ADD ITEM SCREEN (Phase D requirement)
        <ScrollView contentContainerStyle={styles.screenContainer}>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Add Item (Full)</Text>
            <TextInput style={styles.input} placeholder="Dish name" value={addDish} onChangeText={setAddDish} />
            <TextInput style={styles.input} placeholder="Description" value={addDesc} onChangeText={setAddDesc} />
            <TouchableOpacity style={styles.dropdown} onPress={() => setModalVisible(true)}>
              <Text style={styles.dropdownText}>{ICONS[addCourse]} {addCourse}</Text>
            </TouchableOpacity>
            <TextInput style={styles.input} placeholder="Price (R)" keyboardType="numeric" value={addPrice} onChangeText={setAddPrice} />
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 10 }}>
              <TouchableOpacity
                style={[styles.primaryBtn, { flex: 0.48 }]}
                onPress={() => {
                  const ok = handleAddItem({ dish: addDish, description: addDesc, course: addCourse, price: addPrice });
                  if (ok) {
                    clearAddFields();
                    setScreen("home");
                  }
                }}
              >
                <Text style={styles.primaryText}>Save & Back</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.ghostBtn, { flex: 0.48 }]}
                onPress={() => {
                  clearAddFields();
                  setScreen("home");
                }}
              >
                <Text style={styles.ghostText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      )}

      {screen === "filter" && (
        // FILTER SCREEN
        <View style={[styles.screenContainer, { paddingTop: 20 }]}>
          <Text style={styles.sectionTitle}>Filter by Course</Text>

          <View style={styles.card}>
            {COURSES.map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.filterBtn, filterCourse === c && styles.filterActive]}
                onPress={() => setFilterCourse(c)}
              >
                <Text style={filterCourse === c ? styles.filterTextActive : styles.filterText}>{ICONS[c]} {c}</Text>
              </TouchableOpacity>
            ))}
            <View style={{ marginTop: 12 }}>
              <Button title="Clear Filter" onPress={() => setFilterCourse("Starters")} />
            </View>
          </View>

          <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Results: {filteredItems.length}</Text>

          <FlatList
            data={filteredItems}
            keyExtractor={(i) => i.id}
            ListEmptyComponent={<Text style={styles.empty}>No items for {filterCourse}</Text>}
            renderItem={({ item }) => (
              <View style={styles.menuRow}>
                <Image source={{ uri: item.image }} style={styles.thumb} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuTitle}>{ICONS[item.course]} {item.dish}</Text>
                  {item.description ? <Text style={styles.menuDesc}>{item.description}</Text> : null}
                  <Text style={styles.menuPrice}>R{item.price.toFixed(2)}</Text>
                </View>
                <TouchableOpacity style={styles.remove} onPress={() => removeItem(item.id)}>
                  <Text style={{ color: "white", fontWeight: "700" }}>Remove</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </View>
      )}

      {/* Course selection modal (shared) */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={{ fontWeight: "700", marginBottom: 8 }}>Select Course</Text>
            {COURSES.map((c) => (
              <TouchableOpacity
                key={c}
                style={styles.modalOption}
                onPress={() => {
                  // choose course for whichever form is active
                  if (screen === "add") {
                    setAddCourse(c);
                  } else {
                    // prefer inline home form (when on home)
                    setCourse(c);
                    setAddCourse(c); // keep both in sync
                  }
                  setModalVisible(false);
                }}
              >
                <Text style={{ fontSize: 16 }}>{ICONS[c]} {c}</Text>
              </TouchableOpacity>
            ))}
            <View style={{ marginTop: 10 }}>
              <Button title="Close" onPress={() => setModalVisible(false)} />
            </View>
          </View>
        </View>
      </Modal>

      {/* footer quick controls */}
      <View style={styles.footer}>
        <Text style={{ color: "#004d40" }}>Total items: {menu.length}</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity style={styles.smallBtn} onPress={() => setScreen("home")}>
            <Text>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.smallBtn} onPress={() => setScreen("add")}>
            <Text>Add Item</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.smallBtn} onPress={() => setScreen("filter")}>
            <Text>Filter</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.smallBtn, { backgroundColor: "#d32f2f" }]} onPress={resetMenu}>
            <Text style={{ color: "white" }}>Clear</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  header: { padding: 16, paddingTop: 30, backgroundColor: "#e0f7fa" },
  appTitle: { fontSize: 26, fontWeight: "800", color: "#004d40", textAlign: "center" },
  appSubtitle: { fontSize: 12, color: "#00695c", textAlign: "center", marginTop: 4 },

  navRow: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 8, backgroundColor: "#b2dfdb" },
  navBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  navActive: { backgroundColor: "#00796b" },
  navText: { color: "#004d40", fontWeight: "700" },

  screenContainer: { padding: 14, paddingBottom: 120 },

  stats: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12, backgroundColor: "#b2dfdb", padding: 10, borderRadius: 10 },
  statItem: { alignItems: "center", flex: 1 },
  statIcon: { fontSize: 20 },
  statLabel: { color: "#004d40", fontWeight: "700" },
  statValue: { color: "#004d40", marginTop: 4 },

  card: { backgroundColor: "white", padding: 12, borderRadius: 10, marginVertical: 6, borderWidth: 1, borderColor: "#e0f2f1" },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#004d40", marginBottom: 8 },
  input: { borderWidth: 1, borderColor: "#b2dfdb", borderRadius: 8, padding: 10, marginBottom: 8, backgroundColor: "#fff" },

  dropdown: { borderWidth: 1, borderColor: "#b2dfdb", borderRadius: 8, padding: 12, marginBottom: 8, backgroundColor: "#fff" },
  dropdownText: { color: "#004d40", fontWeight: "700" },

  primaryBtn: { backgroundColor: "#00796b", padding: 12, borderRadius: 8, alignItems: "center" },
  primaryText: { color: "white", fontWeight: "800" },
  ghostBtn: { backgroundColor: "#e0f2f1", padding: 12, borderRadius: 8, alignItems: "center" },
  ghostText: { color: "#004d40", fontWeight: "700" },

  menuRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", padding: 8, borderRadius: 10, marginVertical: 6, borderWidth: 1, borderColor: "#e0f2f1" },
  thumb: { width: 64, height: 64, borderRadius: 8, marginRight: 12 },
  menuTitle: { fontWeight: "800", color: "#004d40" },
  courseTag: { fontWeight: "600", color: "#00796b", fontStyle: "italic", fontSize: 12 },
  menuDesc: { color: "#555", marginTop: 2 },
  menuPrice: { color: "#00796b", fontWeight: "800", marginTop: 6 },

  remove: { backgroundColor: "#d32f2f", paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8 },

  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", alignItems: "center" },
  modalBox: { width: "86%", backgroundColor: "white", padding: 16, borderRadius: 12 },
  modalOption: { paddingVertical: 10 },

  empty: { textAlign: "center", color: "#555", marginVertical: 16 },

  filterBtn: { padding: 12, backgroundColor: "#f1f8f6", borderRadius: 8, marginBottom: 8 },
  filterActive: { backgroundColor: "#00796b" },
  filterText: { color: "#004d40", fontWeight: "700" },
  filterTextActive: { color: "white", fontWeight: "800" },

  footer: { padding: 12, borderTopWidth: 1, borderColor: "#e0f2f1", backgroundColor: "#e0f7fa", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  smallBtn: { padding: 8, backgroundColor: "#fff", borderRadius: 8, borderWidth: 1, borderColor: "#b2dfdb" },
});
