# ✅ Todo App — Full-Stack Task Manager

A simple, clean, and beautiful **full-stack Todo application** built with **Python Flask** (backend) and **HTML + CSS + JavaScript** (frontend).

> 🎓 Perfect for first-year college students and beginner developers looking to build a portfolio project!

![Tech Stack](https://img.shields.io/badge/Flask-Backend-blue?style=flat-square)
![Tech Stack](https://img.shields.io/badge/Vanilla_JS-Frontend-yellow?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## ✨ Features

| Feature | Description |
|---------|------------|
| ➕ **Add Tasks** | Create new tasks with a clean input form |
| ✅ **Complete Tasks** | Toggle tasks as done with custom checkboxes |
| ✏️ **Edit Tasks** | Inline editing — click the edit button to modify |
| 🗑️ **Delete Tasks** | Remove tasks with a smooth animation |
| 🔍 **Filter Tasks** | View All, Active, or Completed tasks |
| 🧹 **Clear Completed** | Bulk-remove all finished tasks |
| 📅 **Timestamps** | Every task shows when it was created |
| 💾 **Offline Mode** | Works without backend using localStorage |
| 🎨 **Modern UI** | Glassmorphism, animated blobs, micro-interactions |
| 📱 **Responsive** | Looks great on desktop, tablet, and mobile |

---

## 📁 Project Structure

```
todo-app/
├── backend/               ← Python Flask API
│   ├── app.py             ← Main server code (REST API)
│   ├── requirements.txt   ← Python dependencies
│   └── tasks.json         ← Data file (auto-created)
│
├── frontend/              ← HTML + CSS + JS
│   ├── index.html         ← Main HTML page
│   ├── style.css          ← All styles
│   └── app.js             ← JavaScript logic
│
└── README.md              ← This file!
```

---

## 🚀 How to Run

### Prerequisites

- **Python 3.7+** installed ([Download Python](https://www.python.org/downloads/))
- A web browser (Chrome, Firefox, Edge, etc.)

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/todo-app.git
cd todo-app
```

### Step 2: Start the Backend (Flask API)

```bash
# Navigate to the backend folder
cd backend

# Install dependencies
pip install -r requirements.txt

# Run the Flask server
python app.py
```

You should see:
```
🚀 Starting Todo API Server...
📍 Server running at: http://localhost:5000
```

> 💡 Keep this terminal open! The backend needs to stay running.

### Step 3: Open the Frontend

Open a **new terminal** (or file explorer) and:

```bash
# Option A: Just double-click the file
# Navigate to frontend/ folder and open index.html in your browser

# Option B: Use Python's built-in server (recommended)
cd frontend
python -m http.server 3000
# Then open http://localhost:3000 in your browser
```

### Step 4: That's it! 🎉

The app will automatically connect to the Flask backend. You'll see a green "Backend connected" badge.

> **💡 Tip:** Even if you don't start the backend, the app works in offline mode using localStorage!

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/tasks` | Get all tasks |
| `POST` | `/tasks` | Add a new task |
| `PUT` | `/tasks/<id>` | Update a task (title/completed) |
| `DELETE` | `/tasks/<id>` | Delete a task |

### Example: Add a Task with curl

```bash
curl -X POST http://localhost:5000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn Flask"}'
```

---

## 🌐 Deployment

### Frontend → Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Import your repo → select `frontend` as the root directory
4. Deploy! ✅

### Backend → Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com) and create a new **Web Service**
3. Connect your repo → set root to `backend`
4. Build command: `pip install -r requirements.txt`
5. Start command: `python app.py`
6. Update `API_URL` in `frontend/app.js` to your Render URL

---

## 🛠️ Technologies Used

- **Backend:** Python, Flask, Flask-CORS
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Storage:** JSON file (backend) + localStorage (frontend fallback)
- **Design:** Glassmorphism, CSS animations, Google Fonts (Inter)

---

## 📝 What I Learned

- Building REST APIs with Flask
- Connecting frontend to backend using `fetch()` API
- CORS and cross-origin requests
- Local storage as a fallback mechanism
- Modern CSS design (glassmorphism, animations)
- Responsive web design
- Project structuring and documentation

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

Made with ❤️ as a beginner full-stack project
