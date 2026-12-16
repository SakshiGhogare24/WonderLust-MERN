# WonderLust-MERN
A full-stack vacation rental platform with secure authentication, property listings, image uploads, reviews, and session management using the MERN backend stack.

## 🚀 Live Demo

🔗 https://wonderlust-mern-v4wg.onrender.com

## 🚀 Live Deployment (AWS EC2 & Docker)

🔗 http://13.235.67.108:8080

 **Docker Hub Repository:** 
 https://hub.docker.com/r/ghogaresakshi24/wonderlust-fullstack
 



## 📸 Features

- 🔐 User Authentication & Authorization
- 🏠 Create, Edit & Delete Property Listings
- 📷 Image Upload using Cloudinary
- ⭐ Ratings & Reviews
- 👤 Listing Ownership & Access Control
- 🔍 Search Listings
- 🏷️ Category-wise Property Filtering
- 📱 Responsive Design
- 💬 Flash Messages for User Feedback
- 🛡️ Server-side Validation using Joi
- 🍪 Session & Cookie Based Authentication

---

## 🛠️ Tech Stack

### Frontend
- HTML5
- CSS3
- Bootstrap 5
- JavaScript
- EJS

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas
- Mongoose

### Authentication
- Passport.js
- Passport Local
- Express Session
- Cookie Parser

### Image Storage
- Cloudinary
- Multer
- Multer Storage Cloudinary

### Validation
- Joi

### Deployment
- Render
- MongoDB Atlas

---

The application follows the **MVC (Model-View-Controller)** architecture for better code organization and maintainability.

---

## ✨ Key Functionalities

### User
- Register & Login
- Logout
- Session-based Authentication

### Listings
- Browse all listings
- View listing details
- Add new listing
- Edit own listing
- Delete own listing

### Reviews
- Add Reviews
- Give Ratings
- Delete Own Reviews

### Search
- Search listings by title

### Categories
- Beach
- Mountain
- City
- Luxury
- Camping
- Lake
- Cabin
- Castle
- Trending

---

## 🔒 Security Features

- Authentication using Passport.js
- Authorization for Listings & Reviews
- Password Hashing
- Joi Validation
- Protected Routes
- Secure Session Management

---

## ⚙️ Installation

### Clone Repository

```bash
git clone <your-github-repository-url>
```

### Navigate to Project

```bash
cd WonderLust
```

### Install Dependencies

```bash
npm install
```

### Create `.env`

```env
MONGO_ATLAS_DB=Your MongoDB Atlas URI

CLOUD_NAME=Your Cloudinary Cloud Name
CLOUD_API_KEY=Your Cloudinary API Key
CLOUD_API_SECRET=Your Cloudinary API Secret

SECRET=Your Session Secret
```

### Run Application

```bash
npm start
```

or

```bash
nodemon app.js
```

---

## 📦 Main Packages Used

- express
- mongoose
- ejs
- ejs-mate
- passport
- passport-local
- passport-local-mongoose
- express-session
- connect-flash
- method-override
- joi
- multer
- cloudinary
- multer-storage-cloudinary
- dotenv
- cookie-parser

---

## 👩‍💻 Author

**Sakshi Ghogare**

LinkedIn: https://www.linkedin.com/in/sakshi-ghogare24/

---

## ⭐ Future Improvements

- Wishlist Feature
- Booking System
- Payment Integration
- User Profile
- Maps Integration
- Advanced Filters
- Favorite Listings
- Notifications

---

## 📄 License

This project is developed for educational purposes and learning the MERN Stack.
