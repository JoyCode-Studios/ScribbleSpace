# ScribbleSpace Blueprint

## Overview

ScribbleSpace is a real-time, collaborative whiteboard application designed for creative individuals and teams. It provides a simple and intuitive digital canvas for brainstorming, sketching, and sharing ideas. The application leverages modern web technologies and Firebase for a seamless, interactive experience.

## Core Features & Design

### Application Architecture

*   **Routing:** Hash-based routing for switching between the dashboard and specific whiteboards.
*   **Components:** A modular system built with modern Web Components.
*   **Firestore Security:** Rules defined in `firestore.rules` ensure that users can only access boards they own or that are explicitly shared with them.

### Authentication

*   **Component:** `auth-component`
*   **Functionality:** Standard email/password and Google sign-in.

### Dashboard

*   **Component:** `dashboard-component`
*   **Functionality:** Lists user-owned whiteboards and allows for the creation of new boards.

### Whiteboard & Collaboration

*   **Components:** `<whiteboard-canvas>`, `<toolbar-component>`, `<share-component>`
*   **Functionality:**
    *   Dynamically loads board content based on the URL.
    *   Supports "Pen" and "Text" tools.
*   **Real-Time Collaboration:**
    *   **Sharing:** A `<share-component>` allows board owners to set their boards to `public_edit`, making them accessible to anyone with the link.
    *   **Live Cursors:** Users can see the cursors of other participants on the same board in real-time. Cursor positions are broadcasted through a `presence` collection in Firestore.
    *   **Live Drawing:** All pen strokes and text additions are saved and loaded in real-time, allowing for simultaneous editing.

## Current Plan

### Step 5: Implement Real-Time Collaboration

*   **DONE:** Create the `<share-component>` to manage board privacy and generate a shareable link.
*   **DONE:** Add a "Share" button to the toolbar that opens the share dialog.
*   **DONE:** Implement real-time cursor tracking by broadcasting and subscribing to cursor positions in Firestore.
*   **DONE:** Create `firestore.rules` to define security for public and private boards.
