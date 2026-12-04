/**
 * This file is the entry point for the React app, it sets up the root
 * element and renders the App component to the DOM.
 *
 * It is included in `src/index.html`.
 */

import { lazy, Suspense, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {createBrowserRouter, RouterProvider} from "react-router";
import LogInForm from "@/pages/LogInForm.tsx";

// the role pages are loaded lazily: every user downloads only the code of the page they open, not the pages of
// the other roles. the log in page is the start of every visit, so it stays in the main bundle
const Admin = lazy(() => import("@/pages/Admin.tsx").then(m => ({default: m.Admin})));
const User = lazy(() => import("@/pages/User.tsx").then(m => ({default: m.User})));
const Accountant = lazy(() => import("@/pages/Accountant.tsx").then(m => ({default: m.Accountant})));
const UserDetails = lazy(() => import("@/pages/UserDetails.tsx").then(m => ({default: m.UserDetails})));

// shown while the code of a page is being downloaded
function page(element: ReactNode) {
    return <Suspense fallback={<div className="page-loading">Loading…</div>}>{element}</Suspense>;
}

const elem = document.getElementById("root")!;
const app = (
    <RouterProvider router={createBrowserRouter([
        {
            path: "/",
            element: <LogInForm/>
        },
        {
          path: '/admin_page',
          element: page(<Admin/>)
        },
        {
          path: '/admin_page/users/:id',
          element: page(<UserDetails/>)
        },
        {
            path: '/user_page',
            element: page(<User/>)
        },
        {
            path: '/accountant',
            element: page(<Accountant/>)
        },
        {
          path: '/accountant/users/:id',
          element: page(<UserDetails/>)
        }
    ])}/>
);

// https://bun.com/docs/bundler/hot-reloading#import-meta-hot-data
(import.meta.hot.data.root ??= createRoot(elem)).render(app);
