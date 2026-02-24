import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  const [login, setLogin] = useState({ email: "", pass: "" });

  const [book, setBook] = useState({
    title: "",
    author: "",
    cat: "Fiction",
    pdf: null
  });

  /* LOAD DATA */
  useEffect(() => {
    const defaultUsers = [
      { name: "Admin", email: "admin@gmail.com", pass: "1234" }
    ];

    const defaultBooks = [
      {
        id: 1,
        title: "C Programming",
        author: "Dennis Ritchie",
        cat: "Programming",
        status: "Available",
        owner: null,
        pdfName: "c_programming.pdf"
      },
      {
        id: 2,
        title: "Physics",
        author: "H C Verma",
        cat: "Science",
        status: "Available",
        owner: null,
        pdfName: "physics.pdf"
      }
    ];

    const u = JSON.parse(localStorage.getItem("users")) || defaultUsers;
    const b = JSON.parse(localStorage.getItem("books")) || defaultBooks;
    const c = JSON.parse(localStorage.getItem("current"));
    const t = localStorage.getItem("theme");

    setUsers(u);
    setBooks(b);
    setCurrentUser(c);
    if (t === "dark") setDarkMode(true);
    if (c) setPage(3);

    localStorage.setItem("users", JSON.stringify(u));
    localStorage.setItem("books", JSON.stringify(b));
  }, []);

  /* LOGIN */
  function loginUser() {
    const user = users.find(
      u => u.email === login.email && u.pass === login.pass
    );
    if (!user) {
      alert("Invalid Login");
      return;
    }
    setCurrentUser(user);
    localStorage.setItem("current", JSON.stringify(user));
    setPage(3);
  }

  /* LOGOUT */
  function logout() {
    setCurrentUser(null);
    localStorage.removeItem("current");
    setPage(1);
  }

  /* DARK MODE */
  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  /* ADD BOOK */
  function addBook() {
    if (!book.title || !book.author || !book.pdf) {
      alert("Fill all fields and upload PDF");
      return;
    }

    const newBook = {
      id: Date.now(),
      title: book.title,
      author: book.author,
      cat: book.cat,
      status: "Available",
      owner: null,
      pdfName: book.pdf.name
    };

    const newBooks = [newBook, ...books];
    setBooks(newBooks);
    localStorage.setItem("books", JSON.stringify(newBooks));

    setBook({ title: "", author: "", cat: "Fiction", pdf: null });
    document.getElementById("pdfInput").value = "";
  }

  /* ISSUE */
  function issueBook(id) {
    const newBooks = books.map(b =>
      b.id === id ? { ...b, status: "Issued", owner: currentUser.email } : b
    );
    setBooks(newBooks);
    localStorage.setItem("books", JSON.stringify(newBooks));
  }

  /* RETURN */
  function returnBook(id) {
    const newBooks = books.map(b =>
      b.id === id ? { ...b, status: "Available", owner: null } : b
    );
    setBooks(newBooks);
    localStorage.setItem("books", JSON.stringify(newBooks));
  }

  /* DELETE (ADMIN) */
  function deleteBook(id) {
    if (!window.confirm("Delete this book?")) return;
    const newBooks = books.filter(b => b.id !== id);
    setBooks(newBooks);
    localStorage.setItem("books", JSON.stringify(newBooks));
  }

  /* OPEN (DEMO ONLY) */
  function openBook(title) {
    alert("❌ PDF Not Available for " + title);
  }

  return (
    <div className={darkMode ? "container dark" : "container"}>
      {page === 1 && (
        <div className="card center">
          <h1>📚 Library Management</h1>
          <input
            placeholder="Email"
            value={login.email}
            onChange={e => setLogin({ ...login, email: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password"
            value={login.pass}
            onChange={e => setLogin({ ...login, pass: e.target.value })}
          />
          <button onClick={loginUser}>Login</button>
          <p className="hint">admin@gmail.com / 1234</p>
        </div>
      )}

      {page === 3 && currentUser && (
        <>
          <div className="header">
            <h3>Welcome, {currentUser.name}</h3>
            <div>
              <button onClick={toggleTheme}>
                {darkMode ? "☀️ Light" : "🌙 Dark"}
              </button>
              <button onClick={logout}>Logout</button>
            </div>
          </div>

          <div className="card">
            <h2>Add Book</h2>
            <input
              placeholder="Title"
              value={book.title}
              onChange={e => setBook({ ...book, title: e.target.value })}
            />
            <input
              placeholder="Author"
              value={book.author}
              onChange={e => setBook({ ...book, author: e.target.value })}
            />
            <select
              value={book.cat}
              onChange={e => setBook({ ...book, cat: e.target.value })}
            >
              <option>Fiction</option>
              <option>Science</option>
              <option>Programming</option>
              <option>Education</option>
            </select>
            <input
              id="pdfInput"
              type="file"
              accept=".pdf"
              onChange={e => setBook({ ...book, pdf: e.target.files[0] })}
            />
            <button onClick={addBook}>Add</button>
          </div>

          <div className="card">
            <h2>Books</h2>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Book</th>
                  <th>Category</th>
                  <th>PDF</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {books.map((b, i) => (
                  <tr key={b.id}>
                    <td>{i + 1}</td>
                    <td><b>{b.title}</b><br />{b.author}</td>
                    <td>{b.cat}</td>
                    <td>{b.pdfName}</td>
                    <td>{b.status}</td>
                    <td>
                      {b.status === "Available" && (
                        <button onClick={() => issueBook(b.id)}>Issue</button>
                      )}
                      {b.status === "Issued" && (
                        <button className="open" onClick={() => openBook(b.title)}>
                          Open
                        </button>
                      )}
                      {b.owner === currentUser.email && (
                        <button className="return" onClick={() => returnBook(b.id)}>
                          Return
                        </button>
                      )}
                      {currentUser.email === "admin@gmail.com" && (
                        <button className="delete" onClick={() => deleteBook(b.id)}>
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default App;