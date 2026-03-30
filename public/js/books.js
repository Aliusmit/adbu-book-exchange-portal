// Global current user ID - will be set by checkSession
let currentUserId = 0;
let isLoggedIn = false;

// Check session and get current user
async function checkSessionForBooks() {
  try {
    const response = await fetch("/api/session")
    const data = await response.json()
    
    if (data.isLoggedIn) {
      isLoggedIn = true;
      currentUserId = data.user.id;
      localStorage.setItem("userId", data.user.id);
    } else {
      isLoggedIn = false;
      currentUserId = parseInt(localStorage.getItem("userId")) || 0;
    }
    
    return data;
  } catch (err) {
    console.error("Session check error:", err);
    currentUserId = parseInt(localStorage.getItem("userId")) || 0;
    return { isLoggedIn: false };
  }
}

async function loadBooks() {
  try {
    const res = await fetch("/api/books")
    
    if (!res.ok) {
      throw new Error("Failed to fetch books")
    }
    
    const books = await res.json()
    const container = document.getElementById("booksContainer")
    
    if (!container) {
      console.error("Books container not found")
      return
    }
    
    container.innerHTML = ""
    
    if (books.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
            </svg>
          </div>
          <h3>No books available</h3>
          <p>Be the first to list a book!</p>
          <a href="/register" class="cta-button primary">Get Started</a>
        </div>
      `
      return
    }
    
    // Check session first
    await checkSessionForBooks();
    
    books.forEach((book, index) => {
      // Handle different API response formats
      const listingType = book.listing_type || book.type || 'sell';
      const sellerId = book.seller_id || book.user_id;
      const price = book.price || 0;
      const condition = book.condition || 'Good';
      const title = book.title || 'Untitled';
      const author = book.author || 'Unknown Author';
      const description = book.description || '';
      const imageUrl = book.image_url || (book.image ? `/uploads/${book.image}` : '');
      
      const typeLabel = listingType === 'exchange' ? 'For Exchange' : 'For Sale';
      const typeClass = listingType === 'exchange' ? 'type-exchange' : 'type-sell';
      const isOwnBook = String(sellerId) === String(currentUserId);
      
      // Default image
      const fallbackImage = 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=500&fit=crop';
      const displayImage = imageUrl || fallbackImage;
      
      let buttonsHtml = ''
      if (isOwnBook) {
        buttonsHtml = `
          <button class="delete-btn" onclick="deleteBook('${book.id}', this)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            Remove Listing
          </button>
        `
      } else if (isLoggedIn) {
        const sellerEmail = book.seller_email || book.user_email || '';
        const sellerPhone = book.seller_phone || book.phone || '';
        buttonsHtml = `
          <button class="contact-btn" onclick="showContact('${sellerEmail}', '${sellerPhone}', '${title.replace(/'/g, "\\'")}')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
            Contact Seller
          </button>
        `
      } else {
        buttonsHtml = `
          <button class="contact-btn" onclick="showLoginPrompt()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            Login to Contact
          </button>
        `
      }
      
      const priceDisplay = listingType === 'exchange' ? 'Exchange' : `₹${price}`
      
      const bookHtml = `
        <div class="book-card" data-type="${listingType}" data-aos="fade-up" data-aos-delay="${index * 100}">
          <span class="book-type ${typeClass}">${typeLabel}</span>
          <img src="${displayImage}" alt="${title}" onerror="this.src='${fallbackImage}'">
          <h3>${title}</h3>
          <p class="author">by ${author}</p>
          ${description ? `<p class="description">${description.substring(0, 80)}${description.length > 80 ? '...' : ''}</p>` : ''}
          <div class="meta">
            <span class="price">${priceDisplay}</span>
            <span class="condition">${condition}</span>
          </div>
          ${buttonsHtml}
        </div>
      `
      container.innerHTML += bookHtml
    })
  } catch (err) {
    console.error("Error loading books:", err)
    const container = document.getElementById("booksContainer")
    if (container) {
      container.innerHTML = `
        <div class="error" style="grid-column: 1/-1; text-align: center; padding: 3rem;">
          <p>Error loading books. Please try again later.</p>
        </div>
      `
    }
  }
}

// Show login prompt for non-logged in users
function showLoginPrompt() {
  if (confirm("You need to login to contact sellers. Would you like to login now?")) {
    window.location.href = "/login";
  }
}

// Show contact information for logged in users
function showContact(email, phone, bookTitle) {
  if (!isLoggedIn) {
    showLoginPrompt();
    return;
  }
  
  const modal = document.getElementById("contactModal");
  const info = document.getElementById("contactInfo");
  
  if (!email) {
    alert('Seller email not available');
    return;
  }
  
  info.innerHTML = `
    <p><strong>Book:</strong> ${bookTitle}</p>
    <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
    ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : '<p><strong>Phone:</strong> Not provided</p>'}
    <p class="contact-note">Contact the seller to arrange the purchase or exchange.</p>
  `;
  
  modal.style.display = "block";
  modal.style.opacity = '1';
}

// Delete book function
async function deleteBook(bookId, button) {
  if (!confirm("Are you sure you want to delete this book?")) {
    return
  }
  
  // Show loading state
  const originalText = button.innerHTML
  button.innerHTML = '<span class="spinner"></span>Removing...'
  button.disabled = true
  
  try {
    const response = await fetch(`/api/books/${bookId}`, {
      method: "DELETE"
    })
    
    if (response.ok) {
      // Find the card and remove it with animation
      const card = button.closest('.book-card');
      if (card) {
        card.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => {
          card.remove();
          // Check if there are no more books
          const container = document.getElementById("booksContainer");
          if (container && container.children.length === 0) {
            loadBooks(); // Reload to show empty state
          }
        }, 300);
      }
    } else {
      const result = await response.json()
      alert(result.error || "Error deleting book")
      button.innerHTML = originalText
      button.disabled = false
    }
  } catch (err) {
    console.error("Error deleting book:", err)
    alert("Error deleting book")
    button.innerHTML = originalText
    button.disabled = false
  }
}

// Add fadeOut animation
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeOut {
    from { opacity: 1; transform: translateY(0); }
    to { opacity: 0; transform: translateY(-20px); }
  }
`;
document.head.appendChild(style);

// Only load books if on a page with the books container
if (document.getElementById("booksContainer")) {
  loadBooks()
}

