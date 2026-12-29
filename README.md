# HunarHub – AI-Powered Local Marketplace

An AI-powered local marketplace that connects clients with skilled service providers, making it easier to discover, hire, and collaborate with professionals for digital and on-site services.

## Overview

HunarHub is a full-stack marketplace platform developed to bridge the gap between clients and service providers. It allows clients to post jobs, explore service providers, hire professionals, and manage projects, while providers can showcase their expertise, publish gigs, and submit proposals.

The platform also integrates AI-powered recommendation capabilities to help users discover relevant opportunities and services.

## Key Features

- **Role-Based Authentication:** Separate functionality for Clients, Providers, and Administrators.
- **Job Management:** Clients can create, update, and manage job postings.
- **Proposal Management:** Providers can submit proposals, while clients can review and accept them.
- **Gig Management:** Providers can create and manage service listings.
- **Order Management:** Manage project progress, deliveries, revisions, and completion.
- **Real-Time Chat:** WebSocket-based communication between users.
- **Notifications:** Receive updates about important platform activities.
- **AI-Powered Recommendations:** Semantic matching using Gemini-generated embeddings and cosine similarity.
- **Reviews and Ratings:** Clients can review service providers after completed projects.
- **Location Integration:** Location-based functionality for discovering relevant services.
- **Bilingual Profiles:** Support for Urdu and English profile information.

## Technology Stack

### Frontend
- React 19
- TypeScript
- Vite
- Redux Toolkit / RTK Query
- Tailwind CSS
- shadcn/ui
- Ant Design

### Backend
- Node.js
- Express.js
- TypeScript
- REST APIs
- JWT Authentication
- WebSockets

### Database
- MongoDB
- Mongoose

### AI Integration
- Google Gemini API
- Gemini Embeddings
- Cosine Similarity

### Other Tools and Services
- Cloudinary
- Git and GitHub

## User Roles

### Client
- Create and manage job postings.
- Explore available service providers and gigs.
- Submit and manage orders.
- Review completed projects.

### Service Provider
- Create and manage service gigs.
- Browse relevant job opportunities.
- Submit proposals.
- Manage accepted projects and deliveries.

### Administrator
- Manage users and platform activities.
- Monitor marketplace operations.

## System Architecture

HunarHub follows a client-server architecture:

- **Frontend:** React application responsible for the user interface and client-side interactions.
- **Backend:** Express.js REST API responsible for business logic, authentication, and data processing.
- **Database:** MongoDB stores application data.
- **Real-Time Communication:** WebSockets enable instant communication and real-time updates.
- **AI Services:** Google Gemini embeddings support semantic recommendation functionality.

## Installation and Setup

### Prerequisites

- Node.js
- MongoDB
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Asad-Ali01/Local-MarketPlace-FYP.git

cd Local-MarketPlace-FYP
```

### 2. Install Dependencies

Install frontend and backend dependencies separately:

```bash
cd frontend
npm install
```

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create the required `.env` files in the frontend and backend directories.

Configure the necessary environment variables, including database connection, authentication secrets, Cloudinary credentials, and AI API credentials.

Refer to the environment configuration requirements before starting the application.

### 4. Run the Application

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

## AI-Powered Recommendation System

HunarHub integrates semantic recommendation functionality using Google Gemini Embeddings.

The system converts relevant job and gig information into numerical vector representations (embeddings). Cosine similarity is then used to measure semantic similarity between these representations and identify relevant opportunities.

This allows the platform to recommend opportunities based on contextual meaning rather than relying only on exact keyword matching.

## Project Status

The project is currently under development. Some features and improvements are still being finalized.

## Future Improvements

- **Bilingual Support:** Introduce complete Urdu and English language support across the platform to improve accessibility and usability for a wider range of users.
- **Comprehensive Notification System:** Implement a notification system for Clients, Service Providers, and Administrators to keep them informed about important platform activities, updates, and events.
- **Location-Based Recommendations:** Enhance the AI-powered recommendation system by incorporating geographical location into the matching process to suggest relevant jobs and services based on users' locations.
- **Recommendation Optimization:** Further improve the accuracy and relevance of AI-powered recommendations through continuous optimization of semantic matching.

## Contributors

Developed as a Final Year Project (FYP).

**GitHub Repository:**  
https://github.com/Asad-Ali01/Local-MarketPlace-FYP
