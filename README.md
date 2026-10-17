# Online Event Ticketing System

## Introduction
Welcome to the Online Event Ticketing System! This is a full-stack web application that allows users to browse, search, and purchase tickets for various events such as concerts, sports games, and theater shows.

## Features
- Browse and search for events.
- Book tickets and view booking history.
- Event organizers can create and manage events.
- Admins have full control over users and events.

## Getting Started
### Prerequisites
Before running the project, ensure you have the following installed:
- Node.js
- MongoDB
- Git

### Installation
1. Clone the repository:
   ```sh
   git clone https://github.com/your-username/event-ticketing-system.git
   ```
2. Navigate to the project directory:
   ```sh
   cd event-ticketing-system
   ```
3. Install dependencies:
   ```sh
   npm install
   ```
4. Set up environment variables in a `.env` file (refer to `.env.example` for required variables).
5. Start the development server:
   ```sh
   npm start
   ```

### Demo data
Load sample events (with images), bookings and three demo accounts:
```sh
npm run seed
```
Demo logins (password `Demo1234!`): `admin@eventtix.demo`, `organizer@eventtix.demo`, `user@eventtix.demo`.

The script only replaces data owned by those demo accounts, so it is safe to re-run. It refuses to run against a remote `MONGO_URI` (e.g. Atlas) unless you pass `--force`: `npm run seed -- --force`.

Event booking and cancellation use MongoDB transactions, so a local database must run as a replica set (Atlas already does).

## Contributing
We welcome contributions! Follow these steps:
1. Fork the repository.
2. Create a new branch:
   ```sh
   git checkout -b feature-name
   ```
3. Make your changes and commit them:
   ```sh
   git commit -m "Add new feature"
   ```
4. Push to your fork:
   ```sh
   git push origin feature-name
   ```
5. Open a pull request.

## License
This project is licensed under the Apache-2.0 license.

## Contact
For any inquiries, feel free to reach out!
