# 🍏 Food Donation Platform

A web-based Food Donation Platform that connects Donors, NGOs, Volunteers, and Administrators to reduce food waste and help people in need.

## 📌 Features

### 👤 Donor

* Register and Login
* Post food donations
* Add food details, quantity, expiry date, contact number, and pickup address

### 🏢 NGO

* View available food donations
* Claim food donations
* Manage claimed donations

### 🚚 Volunteer

* View claimed donations
* Assist in food delivery and pickup

### 🔑 Administrator

* Secure admin login
* View all donations
* Delete inappropriate or invalid donations

## 🛠️ Technologies Used

### Frontend

* HTML5
* CSS3
* JavaScript

### Backend

* Node.js
* Express.js

### Database

* MySQL

### Authentication

* bcryptjs
* express-session

## 📂 Project Structure

food-donation-platform/

├── public/

│ ├── index.html

│ ├── register.html

│ ├── login-donor.html

│ ├── login-ngo.html

│ ├── login-volunteer.html

│ ├── login-admin.html

│ ├── dashboard.html

│ ├── script.js

│ └── style.css

├── server.js

├── package.json

├── package-lock.json

├── database.sql

└── .gitignore

## 🚀 Installation

1. Clone the repository

```bash
git clone https://github.com/shantikabiraj-del/food-donation-platform.git
```

2. Install dependencies

```bash
npm install
```

3. Create MySQL database

```sql
CREATE DATABASE food_donation_db;
```

4. Run database.sql

5. Start the server

```bash
node server.js
```

6. Open browser

```txt
http://localhost:3000
```

## 🎯 Future Enhancements

* Email Notifications
* Food Pickup Tracking
* Google Maps Integration
* Real-Time Donation Updates
* Admin Analytics Dashboard

## 👩‍💻 Author

**Shanti Kabiraj**

B.Tech CSE Student

NIST Institute of Engineering and Technology, Bhubaneswar

GitHub: https://github.com/shantikabiraj-del

LinkedIn: https://www.linkedin.com/in/shanti-kabiraj-969424371

## ⭐ Project Goal

To minimize food wastage and help distribute excess food to NGOs and people in need through a simple and efficient web platform.
