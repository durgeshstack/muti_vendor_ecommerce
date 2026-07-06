# Multi-Vendor E-Commerce Platform

A full-stack multi-vendor e-commerce platform built with modern web technologies. This project is divided into two main parts: a Next.js frontend client and a Node.js backend server.

## Project Structure

- **/client**: The frontend application built with Next.js, React, and Tailwind CSS.
- **/server**: The backend API built with Node.js, Express/Fastify (TypeScript), Knex.js, and Zod.

## Getting Started

### Prerequisites

Ensure you have the following installed on your machine:
- Node.js (v18 or higher recommended)
- npm or yarn

### 1. Client Setup

Navigate to the client directory and install the dependencies:

```bash
cd client
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will run on [http://localhost:3000](http://localhost:3000).

### 2. Server Setup

Navigate to the server directory and install the dependencies:

```bash
cd server
npm install
```

Set up your environment variables by creating a `.env` file (you can copy a sample `.env.example` if available).

Start the backend development server:

```bash
npm run dev
```

## Features

- Multi-vendor support with independent vendor dashboards
- Admin panel for platform management
- Secure authentication and authorization
- Scalable database architecture

## Tech Stack

**Frontend:**
- [Next.js](https://nextjs.org/)
- [React](https://reactjs.org/)
- [TypeScript](https://www.typescriptlang.org/)

**Backend:**
- [Node.js](https://nodejs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Knex.js](https://knexjs.org/) (SQL Query Builder)
- [Zod](https://zod.dev/) (Schema validation)
