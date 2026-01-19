import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:8090/api/books';

// Icons (SVG)
const SearchIcon = () => (
  <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const BookIcon = () => (
  <svg className="header-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const PlusIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const EditIcon = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

const TrashIcon = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const CloseIcon = () => (
  <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

function App() {
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    publishDate: '',
    copies: 1,
    availableCopies: 1,
    category: ''
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm) {
      fetchBooks();
      return;
    }
    try {
      const response = await fetch(`${API_URL}/search?title=${searchTerm}`);
      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error('Error searching:', error);
    }
  };

  const handleSubmit = async () => {
    try {
      const url = editingBook ? `${API_URL}/${editingBook.id}` : API_URL;
      const method = editingBook ? 'PUT' : 'POST';
      
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      fetchBooks();
      closeModal();
    } catch (error) {
      console.error('Error saving book:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bu kitabı silmək istədiyinizdən əminsiniz?')) {
      try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        fetchBooks();
      } catch (error) {
        console.error('Error deleting book:', error);
      }
    }
  };

  const openModal = (book = null) => {
    if (book) {
      setEditingBook(book);
      setFormData(book);
    } else {
      setEditingBook(null);
      setFormData({
        title: '',
        author: '',
        isbn: '',
        publishDate: '',
        copies: 1,
        availableCopies: 1,
        category: ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingBook(null);
  };

  return (
    <div className="app-container">
      {/* Header */}
      <div className="header">
        <div className="header-title">
          <BookIcon />
          <h1>Kitabxana İdarəetmə Sistemi</h1>
        </div>
        <p>Kitabları asanlıqla idarə edin</p>
      </div>

      {/* Search Bar */}
      <div className="search-container">
        <div className="search-controls">
          <div className="search-input-wrapper">
            <SearchIcon />
            <input
              type="text"
              className="search-input"
              placeholder="Kitab adı ilə axtar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button onClick={handleSearch} className="btn btn-primary">
            Axtar
          </button>
          <button onClick={() => openModal()} className="btn btn-success">
            <PlusIcon />
            Yeni Kitab
          </button>
        </div>
      </div>

      {/* Books Grid */}
      {books.length > 0 ? (
        <div className="books-grid">
          {books.map((book) => (
            <div key={book.id} className="book-card">
              <div className="book-header">
                <h3 className="book-title">{book.title}</h3>
                <p className="book-author">Müəllif: {book.author}</p>
                {book.category && (
                  <span className="book-category">{book.category}</span>
                )}
              </div>
              
              <div className="book-details">
                {book.isbn && (
                  <p className="book-detail-item">📚 ISBN: {book.isbn}</p>
                )}
                {book.publishDate && (
                  <p className="book-detail-item">📅 Nəşr tarixi: {book.publishDate}</p>
                )}
                <p className="book-detail-item">
                  ✅ Mövcud: {book.availableCopies} / {book.copies}
                </p>
              </div>

              <div className="book-actions">
                <button onClick={() => openModal(book)} className="btn btn-edit">
                  <EditIcon />
                  Redaktə
                </button>
                <button onClick={() => handleDelete(book.id)} className="btn btn-delete">
                  <TrashIcon />
                  Sil
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <BookIcon />
          <p className="empty-text">Heç bir kitab tapılmadı</p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingBook ? 'Kitabı Redaktə Et' : 'Yeni Kitab Əlavə Et'}
              </h2>
              <button onClick={closeModal} className="close-btn">
                <CloseIcon />
              </button>
            </div>

            <div>
              <div className="form-group">
                <label className="form-label">Kitab Adı *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Müəllif *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.author}
                  onChange={(e) => setFormData({...formData, author: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">ISBN</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.isbn}
                  onChange={(e) => setFormData({...formData, isbn: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Kateqoriya</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Nəşr Tarixi</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.publishDate}
                  onChange={(e) => setFormData({...formData, publishDate: e.target.value})}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Ümumi Say</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={formData.copies}
                    onChange={(e) => setFormData({...formData, copies: parseInt(e.target.value)})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Mövcud Say</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={formData.availableCopies}
                    onChange={(e) => setFormData({...formData, availableCopies: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button onClick={handleSubmit} className="btn btn-primary">
                  {editingBook ? 'Yadda Saxla' : 'Əlavə Et'}
                </button>
                <button onClick={closeModal} className="btn btn-cancel">
                  Ləğv Et
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;