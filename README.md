# A-Train Project

Welcome to the final project!

![image](https://github.com/user-attachments/assets/a734f693-ee9f-48a4-b26a-0e312751b3a7)

---

## Project Overview

### Organization

The A-Train project is a collaborative effort involving the following team members:

- **Aleksandr Kovalenko**
- **Tatiana Demianova**
- **Aliaksandra Tsikhmanovich**
- **Nastassia Ananka**

Each team member has contributed their expertise to ensure the successful development of the serverless application.

### Purpose

The primary goal is to develop a platform for managing train trips. The platform supports different user roles:

- **Anonymous users**: Can search for routes and trips but must authenticate before booking.
- **Authorized users**: Can book trips and view their trip history.
- **Admins**: Can manage stations, carriages, routes and schedules.

---

## Technical Details

### Libraries and Frameworks

- **Angular**: Core framework for building the application.
- **Taiga UI**: A UI component library providing various UI components and styling.
- **Leaflet**: A library for interactive maps.
- **Signal Store**: A lightweight state management solution using signals.

---

## Project Data

### Manager Credentials

To access the system as an admin, use the following credentials:

- **Email**: `admin@admin.com`
- **Password**: `my-password`

### Unit Testing

The project uses **Jest** as the primary tool for testing. Jest not only runs the tests but also generates detailed coverage reports, offering insights into the percentage of code covered by tests.

- **Framework**: Jest
- **Description**: Unit tests are written to test individual components, pages and helpers in isolation. The goal is to ensure that each module behaves as expected and functions independently of other parts of the application.

#### Running Tests

To execute all test suites, use the following command:

```bash
npm run test
```

## User Pages

### Registration Page

- **Description**: Allows users to create a new account by providing necessary details such as email and password.

### Login Page

- **Description**: Authenticates users with their credentials (email and password) to grant access to their accounts.

### User Profile Page

- **Description**: Displays user personal information and a history of past trips.

### Orders Page

- **Description**: Displays user trips.

### Search Page

- **Description**: Enables users to search for available train routes, view detailed trip information, and select routes based on their preferences.

## Manager Pages

### Stations Management

- **Description**: Enables managers to add, update, or remove station data. This functionality is crucial for maintaining accurate and current information about train stations.

### Carriages Management

- **Description**: Manages the configuration and details of train carriages. This includes adding new carriages, updating existing ones.

### Routes Management

- **Description**: Allows admins to create, update, or delete train routes. This page also includes functionality for managing ride schedules and ensuring that routes are accurately represented in the system.
