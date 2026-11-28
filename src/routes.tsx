import { lazy } from "react";
import type { RouteObject } from "react-router-dom";
import RootLayout from "@/components/site/RootLayout";
import NotFound from "@/components/site/NotFound";

// Each page is its own chunk, loaded on demand.
const Home = lazy(() => import("./routes/index"));
const About = lazy(() => import("./routes/about"));
const BlogDetail = lazy(() => import("./routes/blog-detail"));
const Blogs = lazy(() => import("./routes/blogs"));
const Contact = lazy(() => import("./routes/contact"));
const Gallery = lazy(() => import("./routes/gallery"));
const GovernmentProjects = lazy(() => import("./routes/government-projects"));
const Industries = lazy(() => import("./routes/industries"));
const PrivacyPolicy = lazy(() => import("./routes/privacy-policy"));
const Products = lazy(() => import("./routes/products"));
const ProductDetail = lazy(() => import("./routes/product-detail"));
const RequestQuotation = lazy(() => import("./routes/request-quotation"));
const RequestSiteInspection = lazy(() => import("./routes/request-site-inspection"));
const ServiceEnquiry = lazy(() => import("./routes/service-enquiry"));
const Services = lazy(() => import("./routes/services"));
const Technologies = lazy(() => import("./routes/technologies"));
const Terms = lazy(() => import("./routes/terms-and-conditions"));

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/about", element: <About /> },
      { path: "/blogs", element: <Blogs /> },
      { path: "/blogs/:slug", element: <BlogDetail /> },
      { path: "/contact", element: <Contact /> },
      { path: "/gallery", element: <Gallery /> },
      { path: "/government-projects", element: <GovernmentProjects /> },
      { path: "/industries", element: <Industries /> },
      { path: "/privacy-policy", element: <PrivacyPolicy /> },
      { path: "/products", element: <Products /> },
      { path: "/products/:slug", element: <ProductDetail /> },
      { path: "/request-quotation", element: <RequestQuotation /> },
      { path: "/request-site-inspection", element: <RequestSiteInspection /> },
      { path: "/service-enquiry", element: <ServiceEnquiry /> },
      { path: "/services", element: <Services /> },
      { path: "/technologies", element: <Technologies /> },
      { path: "/terms-and-conditions", element: <Terms /> },
      { path: "*", element: <NotFound /> },
    ],
  },
];
