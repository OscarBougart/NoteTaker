import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getNotes, Note, saveNote } from '@/constants/storage';

export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const navigation = useNavigation();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [noteId] = useState(id ?? String(Date.now()));
  const isDirtyRef = useRef(false);

  useEffect(() => {
    if (!id) return;
    getNotes().then((notes) => {
      const note = notes.find((n) => n.id === id);
      if (note) {
        setTitle(note.title);
        setBody(note.body);
      }
    });
  }, [id]);

  async function handleSave() {
    if (!title.trim() && !body.trim()) {
      router.back();
      return;
    }
    const note: Note = {
      id: noteId,
      title: title.trim(),
      body: body.trim(),
      updatedAt: Date.now(),
    };
    await saveNote(note);
    isDirtyRef.current = false;
    router.back();
  }

  useLayoutEffect(() => {
    navigation.setOptions({
      title: id ? 'Edit Note' : 'New Note',
      headerRight: () => (
        <Pressable onPress={handleSave} style={styles.saveButton}>
          <Text style={styles.saveText}>Save</Text>
        </Pressable>
      ),
    });
  }, [title, body]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e: any) => {
      if (!isDirtyRef.current) return;
      e.preventDefault();
      Alert.alert('Discard changes?', 'You have unsaved changes.', [
        { text: 'Keep editing', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => navigation.dispatch(e.data.action),
        },
      ]);
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={88}
    >
      <View style={styles.inner}>
        <TextInput
          style={styles.titleInput}
          placeholder="Title"
          placeholderTextColor="#555"
          value={title}
          onChangeText={(t) => {
            setTitle(t);
            isDirtyRef.current = true;
          }}
          returnKeyType="next"
          maxLength={100}
        />
        <View style={styles.divider} />
        <TextInput
          style={styles.bodyInput}
          placeholder="Start typing your note..."
          placeholderTextColor="#555"
          value={body}
          onChangeText={(t) => {
            setBody(t);
            isDirtyRef.current = true;
          }}
          multiline
          textAlignVertical="top"
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  inner: {
    flex: 1,
    padding: 16,
  },
  titleInput: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '600',
    paddingVertical: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#2C2C2C',
    marginVertical: 12,
  },
  bodyInput: {
    flex: 1,
    color: '#DDDDDD',
    fontSize: 16,
    lineHeight: 24,
  },
  saveButton: {
    marginRight: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F5C518',
    borderRadius: 8,
  },
  saveText: {
    color: '#121212',
    fontWeight: '700',
    fontSize: 14,
  },
});
