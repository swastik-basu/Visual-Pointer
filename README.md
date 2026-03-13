# Visual Pointer – C/C++ Pointer Visualizer for VS Code

Visual Pointer is a VS Code extension designed to help programmers **understand and debug pointer-heavy C/C++ code** by visually highlighting pointer relationships and traversal chains directly inside the editor.

Pointers are one of the most powerful but confusing features in C and C++. This extension helps developers **visualize how pointers reference memory and how they move through data structures such as linked lists.**

---

## ✨ Features

### Pointer Depth Highlighting

Automatically highlights pointers based on their depth.

Example:

```c
int *p;
int **pp;
int ***ppp;
```

Visualization:

```
p   → depth 1
pp  → depth 2
ppp → depth 3
```

---

### Pointer Reference Chain Detection

Tracks pointer references such as:

```c
int a = 10;

int *p = &a;
int **q = &p;
int ***r = &q;
```

Hovering over `r` shows:

```
r → q → p → a
```

---

### Linked List Traversal Visualization

Detects traversal through linked list structures.

Example:

```c
temp = head->next->next;
```

Inline visualization inside the editor:

```
temp = head->next->next;    🔗 temp → head → head->next → head->next->next
```

This makes pointer navigation **much easier to understand during debugging.**

---

### Inline Pointer Annotations

The extension annotates traversal chains directly beside the code, helping developers quickly follow pointer movement without manually tracing it.

---

## 🚀 Installation

Install the extension from the **VS Code Marketplace**.

Or install manually using the `.vsix` file:

```
Extensions → Install from VSIX
```

---

## 🧪 Example Test Code

```c
struct Node{
    int data;
    struct Node* next;
};

int main(){

    struct Node *head;
    struct Node *temp;

    temp = head->next->next;

}
```

Visual Pointer displays:

```
temp → head → head->next → head->next->next
```

---

## 🎯 Motivation

Understanding pointer behavior is difficult, especially for beginners learning:

* linked lists
* dynamic memory allocation
* pointer chains
* nested pointers

This extension was created to **make pointer relationships visible and easier to reason about**.

---

## 🛠 Built With

* JavaScript
* VS Code Extension API
* Regex-based static pointer analysis

---

## 📌 Current Limitations

The extension currently focuses on **static pointer patterns**, including:

* pointer declarations
* pointer reference assignments
* linked list traversal via `->`

More advanced patterns such as `malloc`, pointer arithmetic, and function pointers WILL be added in future versions.

---

## 📬 Contributions

Suggestions and improvements are welcome. Feel free to open issues or submit pull requests.

---

## 👨‍💻 From Swastik with Love ❤️

Created as a developer tooling project to help visualize pointer behavior in C/C++.
