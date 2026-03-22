import "react-native-get-random-values";
import { v7 as uuidv7 } from "uuid";
import React, { ReactNode, useState } from "react";
import {
  StatusBar,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  FlatList,
  StyleProp,
  ViewStyle,
  Modal,
  ToastAndroid,
  StyleSheet,
  Platform,
} from "react-native";
import { Icon } from "react-native-elements";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";

interface Task {
  id: string;
  title: string;
  priority: number;
  date: Date;
}

export default function Index() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [taskId, setTaskId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<number>(3);
  const [date, setDate] = useState(new Date());

  const onSaveTask = () => {
    if (!title.trim()) {
      ToastAndroid.show("Insira uma descrição", ToastAndroid.SHORT);
      return;
    }

    if (taskId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? { id: taskId, title, priority: Number(priority), date }
            : t,
        ),
      );
    } else {
      const newTask: Task = {
        id: uuidv7(),
        title,
        priority: Number(priority),
        date,
      };
      setTasks((prev) => [...prev, newTask]);
    }
    closeModal();
  };

  const onRemoveTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const openEditModal = (task: Task) => {
    setTaskId(task.id);
    setTitle(task.title);
    setPriority(task.priority);
    setDate(new Date(task.date));
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setTaskId(null);
    setTitle("");
    setPriority(3);
    setDate(new Date());
    setIsModalVisible(false);
  };

  const onChangeDate = (_: DateTimePickerEvent, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selectedDate) setDate(selectedDate);
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    const aDate = new Date(a.date);
    const bDate = new Date(b.date);
    aDate.setHours(0, 0, 0, 0);
    bDate.setHours(0, 0, 0, 0);

    const dateDiff = aDate.getTime() - bDate.getTime();
    if (dateDiff !== 0) return dateDiff;

    return a.priority - b.priority;
  });

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Gerenciador de Tarefas</Text>

      <Button onPress={() => setIsModalVisible(true)}>Nova Tarefa</Button>

      <View style={styles.divider} />

      <FlatList
        data={sortedTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Item
            task={item}
            onRemove={() => onRemoveTask(item.id)}
            onEdit={() => openEditModal(item)}
          />
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>Lista vazia</Text>}
      />

      {tasks.length > 0 && (
        <Button style={styles.clearBtn} onPress={() => setTasks([])}>
          Limpar Tudo
        </Button>
      )}

      <Modal visible={isModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {taskId ? "Editar" : "Nova"} Tarefa
            </Text>

            <Text style={styles.label}>Descrição:</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Estudar React Native"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Prioridade (1 é a maior):</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={priority}
                onValueChange={(itemValue) => setPriority(itemValue)}
                style={styles.picker}
              >
                <Picker.Item label="1 - Muito Alta" value={1} />
                <Picker.Item label="2 - Alta" value={2} />
                <Picker.Item label="3 - Média" value={3} />
                <Picker.Item label="4 - Baixa" value={4} />
                <Picker.Item label="5 - Muito Baixa" value={5} />
              </Picker>
            </View>

            <Text style={styles.label}>Prazo:</Text>
            <TouchableOpacity
              style={styles.datePickerBtn}
              onPress={() => setShowDatePicker(true)}
            >
              <Text>{date.toLocaleDateString("pt-BR")}</Text>
              <Icon name="calendar-today" size={20} color="#555" />
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="calendar"
                onChange={onChangeDate}
              />
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalBtnCancel}
                onPress={closeModal}
              >
                <Text>Sair</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalBtnSave}
                onPress={onSaveTask}
              >
                <Text style={{ color: "white" }}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <StatusBar backgroundColor="transparent" barStyle="dark-content" />
    </View>
  );
}

const Item = ({
  task,
  onRemove,
  onEdit,
}: {
  task: Task;
  onRemove: () => void;
  onEdit: () => void;
}) => (
  <View style={styles.itemCard}>
    <View style={{ flex: 1 }}>
      <Text style={styles.itemTitle}>{task.title}</Text>
      <View style={styles.itemDetails}>
        <View
          style={[
            styles.badge,
            { backgroundColor: task.priority === 1 ? "#ffeded" : "#f0f0f0" },
          ]}
        >
          <Text style={[styles.itemDetailText, { fontWeight: "bold" }]}>
            Prio: {task.priority}
          </Text>
        </View>
        <Text style={styles.itemDetailText}>
          Prazo: {task.date.toLocaleDateString("pt-BR")}
        </Text>
      </View>
    </View>
    <View style={styles.actions}>
      <Icon
        name="edit"
        color="#111111"
        onPress={onEdit}
        containerStyle={styles.iconPadding}
      />
      <Icon
        name="delete"
        color="#F44336"
        onPress={onRemove}
        containerStyle={styles.iconPadding}
      />
    </View>
  </View>
);

const Button = ({
  style,
  onPress,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
  children: ReactNode;
}) => (
  <TouchableOpacity onPress={onPress} style={[styles.baseButton, style]}>
    <Text style={styles.buttonText}>{children}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#ffffff" },
  header: {
    marginTop: 40,
    marginBottom: 20,
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  divider: { marginVertical: 15, height: 1, backgroundColor: "#eee" },
  baseButton: {
    backgroundColor: "#111",
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: { color: "white", textAlign: "center", fontWeight: "bold" },
  clearBtn: { marginTop: 10, backgroundColor: "#B71C1C" },
  emptyText: { textAlign: "center", marginTop: 40, color: "#bbb" },
  itemCard: {
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f0f0f0",
    elevation: 2,
  },
  itemTitle: { fontSize: 16, fontWeight: "700" },
  itemDetails: {
    flexDirection: "row",
    marginTop: 8,
    gap: 12,
    alignItems: "center",
  },
  itemDetailText: { fontSize: 12, color: "#666" },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  actions: { flexDirection: "row" },
  iconPadding: { paddingHorizontal: 10 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: { backgroundColor: "white", padding: 24, borderRadius: 20 },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  label: { fontSize: 14, color: "#444", marginBottom: 8, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    marginBottom: 16,
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  picker: {
    height: 50,
    width: "100%",
  },
  datePickerBtn: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    marginBottom: 24,
  },
  modalButtons: { flexDirection: "row", justifyContent: "flex-end", gap: 12 },
  modalBtnCancel: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#f5f5f5",
    minWidth: 80,
    alignItems: "center",
  },
  modalBtnSave: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#111",
    minWidth: 100,
    alignItems: "center",
  },
});
