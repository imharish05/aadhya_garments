-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Dec 11, 2026 at 10:10 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `anr_garments_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `adminusers`
--

CREATE TABLE `adminusers` (
  `id` int(11) NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(180) NOT NULL,
  `password` varchar(255) NOT NULL,
  `roleId` int(11) NOT NULL,
  `isActive` tinyint(1) DEFAULT 1,
  `lastLogin` datetime DEFAULT NULL,
  `avatar` varchar(500) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `adminusers`
--

INSERT INTO `adminusers` (`id`, `name`, `email`, `password`, `roleId`, `isActive`, `lastLogin`, `avatar`, `createdAt`, `updatedAt`) VALUES
(3, 'Super Admin', 'admin@anrgarments.com', '$2b$12$d6ATb1oZFg7kV0O/iR6sLuE8Yfc.9f6iogH3MJBTh/2U5GLCNLbbK', 1, 1, '2026-12-09 11:26:48', NULL, '2026-11-14 12:21:31', '2026-12-09 11:26:48');

-- --------------------------------------------------------

--
-- Table structure for table `banners`
--

CREATE TABLE `banners` (
  `id` int(11) NOT NULL,
  `title` varchar(200) DEFAULT NULL,
  `subtitle` varchar(300) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `ctaText` varchar(80) DEFAULT NULL,
  `ctaLink` varchar(300) DEFAULT NULL,
  `image` varchar(500) NOT NULL,
  `type` enum('HERO','PROMO','DEAL','EXCLUSIVE_DEAL','BRAND','COUNTDOWN','ABOUT') DEFAULT 'PROMO',
  `position` int(11) DEFAULT 0,
  `badgeText` varchar(50) DEFAULT NULL,
  `countdown` datetime DEFAULT NULL,
  `isActive` tinyint(1) DEFAULT 1,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `banners`
--

INSERT INTO `banners` (`id`, `title`, `subtitle`, `description`, `ctaText`, `ctaLink`, `image`, `type`, `position`, `badgeText`, `countdown`, `isActive`, `createdAt`, `updatedAt`) VALUES
(1, '', '', NULL, '', '/products', '/uploads/banners/utywbezt36kbmo7wrfsa.png', 'HERO', 1, '', NULL, 1, '2026-11-16 04:43:48', '2026-11-27 12:04:39'),
(2, '', '', NULL, '', '/products', '/uploads/banners/ensda1givgrpojfpffrk.png', 'HERO', 2, '', NULL, 1, '2026-11-16 04:47:13', '2026-11-27 09:50:15'),
(3, 'Deal of the Month', 'Limited Inventory Remaining! Special Discount', NULL, 'GRAB THE Deal', '/products/rose-santal-elixir', '/uploads/banners/12a27b48-0a05-4055-81a0-3b45815a6677.png', 'COUNTDOWN', 1, '24-HOUR FLASH', '2026-12-09 04:41:00', 0, '2026-12-08 04:40:38', '2026-12-09 09:11:57');

-- --------------------------------------------------------

--
-- Table structure for table `cartitems`
--

CREATE TABLE `cartitems` (
  `id` int(11) NOT NULL,
  `cartId` int(11) NOT NULL,
  `productId` int(11) NOT NULL,
  `variantId` int(11) DEFAULT NULL,
  `quantity` int(11) DEFAULT 1,
  `selectedVariant` longtext DEFAULT NULL CHECK (json_valid(`selectedVariant`)),
  `embroidery` longtext DEFAULT NULL CHECK (json_valid(`embroidery`)),
  `priceAtAdd` decimal(10,2) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- --------------------------------------------------------

--
-- Table structure for table `carts`
--

CREATE TABLE `carts` (
  `id` int(11) NOT NULL,
  `customerId` int(11) DEFAULT NULL,
  `sessionId` varchar(100) DEFAULT NULL,
  `couponId` int(11) DEFAULT NULL,
  `lastEmailSentAt` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `carts`
--

INSERT INTO `carts` (`id`, `customerId`, `sessionId`, `couponId`, `lastEmailSentAt`, `createdAt`, `updatedAt`) VALUES
(1, 1, NULL, NULL, NULL, '2026-11-14 12:20:42', '2026-11-14 12:20:42'),
(2, 2, NULL, NULL, NULL, '2026-11-14 12:20:42', '2026-11-14 12:20:42'),
(3, 3, NULL, NULL, NULL, '2026-11-14 12:20:42', '2026-11-14 12:20:42'),
(4, 4, NULL, NULL, NULL, '2026-11-14 12:20:42', '2026-11-14 12:20:42'),
(5, 5, NULL, NULL, NULL, '2026-11-14 12:20:42', '2026-11-14 12:20:42'),
(6, NULL, 'sess_6e3eee20-0e2e-4fd4-98a7-605a8ce51ff8', NULL, NULL, '2026-11-16 06:52:31', '2026-11-16 06:52:31'),
(7, NULL, 'test-session-1794814652574', NULL, NULL, '2026-11-16 07:37:32', '2026-11-16 07:37:32'),
(8, NULL, 'test-session-1794814717269', NULL, NULL, '2026-11-16 07:38:37', '2026-11-16 07:38:37'),
(9, NULL, 'test-session-1794814794802', NULL, NULL, '2026-11-16 07:39:54', '2026-11-16 07:39:54'),
(120001, 120001, NULL, NULL, NULL, '2026-12-09 12:18:48', '2026-12-09 12:18:48');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(500) DEFAULT NULL,
  `attributes` longtext DEFAULT NULL CHECK (json_valid(`attributes`)),
  `sortOrder` int(11) DEFAULT 0,
  `isActive` tinyint(1) DEFAULT 1,
  `showHeader` tinyint(1) DEFAULT 1,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `showOnHome` tinyint(1) NOT NULL DEFAULT 0,
  `homeGroup` varchar(100) DEFAULT NULL,
  `homeEyebrow` varchar(150) DEFAULT NULL,
  `homeTitle` varchar(200) DEFAULT NULL,
  `homeSubtitle` text DEFAULT NULL,
  `homeCtaText` varchar(150) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image`, `attributes`, `sortOrder`, `isActive`, `showHeader`, `createdAt`, `updatedAt`, `showOnHome`, `homeGroup`, `homeEyebrow`, `homeTitle`, `homeSubtitle`, `homeCtaText`) VALUES
(14, 'Scrub suits for Men', 'scrub-suits', 'Medical scrub suits designed for comfortable, practical shifts for men and women.', '/uploads/categories/rjdkknewcladrmpo0xxs.png', '[]', 0, 1, 1, '2026-11-14 12:21:13', '2026-11-19 04:25:56', 1, NULL, NULL, NULL, NULL, NULL),
(15, 'Scrub suits for Women', 'scrub-suits-for-women', 'Doctor aprons and lab coats for clinical, consultation, and laboratory use.', '/uploads/categories/gwiroztetjh0zkhgqaov.png', '[]', 1, 1, 1, '2026-11-14 12:21:13', '2026-11-19 10:19:24', 1, NULL, NULL, NULL, NULL, NULL),
(16, 'Underscrubs', 'underscrubs', 'Soft, breathable base layers made to wear under medical scrubs.', '/uploads/categories/mdocv1dpf80em8ejmklu.png', '[]', 3, 1, 1, '2026-11-14 12:21:13', '2026-11-20 07:21:00', 1, NULL, NULL, NULL, NULL, NULL),
(18, 'Patient Gown', 'patient-gown', 'Comfortable hospital gowns for patient care, maternity, and OT use.', '/uploads/categories/ehsdiwrtbugyrk8yrf9n.png', '[]', 4, 1, 1, '2026-11-14 12:21:13', '2026-11-19 04:25:56', 1, NULL, NULL, NULL, NULL, NULL),
(19, 'Patient Pant & Shirt', 'patient-pant-shirt', 'Comfortable two-piece patient clothing for hospital wards and inpatient care.', '/uploads/categories/ompkhsvexxf2carln1qq.png', '[]', 6, 1, 1, '2026-11-16 06:27:16', '2026-11-19 04:25:56', 1, NULL, NULL, NULL, NULL, NULL),
(20, 'Aprons', 'aprons', NULL, '/uploads/categories/wyxps7el2vvor32k1i7j.png', '[]', 2, 1, 1, '2026-11-18 09:50:33', '2026-11-19 04:25:56', 1, NULL, NULL, NULL, NULL, NULL),
(21, 'Scrub caps', 'scrub-caps', NULL, '/uploads/categories/zbwevefgbu9wojs1ghny.png', '[]', 5, 1, 1, '2026-11-18 09:51:15', '2026-11-19 04:25:56', 1, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `color_collections`
--

CREATE TABLE `color_collections` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `hex` varchar(20) NOT NULL DEFAULT '#1A175A',
  `image` varchar(500) DEFAULT NULL,
  `link` varchar(300) DEFAULT '#scrubs-collection',
  `badge` varchar(80) DEFAULT NULL,
  `description` varchar(300) DEFAULT NULL,
  `sortOrder` int(11) DEFAULT 0,
  `isActive` tinyint(1) DEFAULT 1,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `color_collections`
--

INSERT INTO `color_collections` (`id`, `name`, `hex`, `image`, `link`, `badge`, `description`, `sortOrder`, `isActive`, `createdAt`, `updatedAt`) VALUES
(1, 'Royal Blue', '#1E40AF', '/uploads/colors/24eb50c3-f4f1-43c8-87c5-9ee1b3ad3c08.jpg', '#scrubs-collection', 'Most ordered', 'Top Seller for Surgery & OT', 0, 1, '2026-11-14 12:20:41', '2026-11-16 05:33:50'),
(2, 'Ceil / Sky Blue', '#60A5FA', '/uploads/colors/3d76c05e-2dd2-47f6-97f2-77642e2cd434.jpg', '#scrubs-collection', 'Most ordered', 'Standard Clinical Ward Pastel', 1, 1, '2026-11-14 12:20:41', '2026-11-16 05:34:20'),
(3, 'Teal', '#0D9488', '/uploads/colors/e896464d-7635-4875-9ed3-93200320af17_mktz0n.png', '#scrubs-collection', 'Most ordered', 'ANR Signature Deep Navy', 2, 1, '2026-11-14 12:20:41', '2026-11-25 05:01:52'),
(8, 'Wine / Burgundy', '#831843', '/uploads/colors/c1b01798-865a-4ce9-9088-24b01a1cef95_jf41fg.png', '#scrubs-collection', NULL, 'Consultant & Dermatology', 7, 1, '2026-11-14 12:20:41', '2026-11-25 05:02:40'),
(9, 'Black', '#0F172A', '/uploads/colors/74162b7b-e928-48da-80bc-ef3992d1684b_saakad.png', '#scrubs-collection', NULL, 'Maternity & Nursing', 8, 1, '2026-11-14 12:20:41', '2026-11-25 05:03:28');

-- --------------------------------------------------------

--
-- Table structure for table `contactenquiries`
--

CREATE TABLE `contactenquiries` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `subject` varchar(255) NOT NULL DEFAULT 'General Inquiry',
  `message` text NOT NULL,
  `status` enum('PENDING','IN_PROGRESS','RESOLVED') NOT NULL DEFAULT 'PENDING',
  `adminNotes` text DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- --------------------------------------------------------

--
-- Table structure for table `coupons`
--

CREATE TABLE `coupons` (
  `id` int(11) NOT NULL,
  `code` varchar(30) NOT NULL,
  `type` enum('PERCENT','FLAT','FREE_SHIPPING') NOT NULL,
  `value` decimal(10,2) NOT NULL,
  `minOrderValue` decimal(10,2) DEFAULT 0.00,
  `maxDiscount` decimal(10,2) DEFAULT NULL,
  `usageLimit` int(11) DEFAULT 1,
  `usageCount` int(11) DEFAULT 0,
  `validFrom` datetime NOT NULL,
  `validUntil` datetime NOT NULL,
  `isActive` tinyint(1) DEFAULT 1,
  `description` varchar(200) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `coupons`
--

INSERT INTO `coupons` (`id`, `code`, `type`, `value`, `minOrderValue`, `maxDiscount`, `usageLimit`, `usageCount`, `validFrom`, `validUntil`, `isActive`, `description`, `createdAt`, `updatedAt`) VALUES
(1, 'WELCOME20', 'PERCENT', 20.00, 0.00, NULL, 1000, 0, '2026-11-18 16:00:27', '2027-11-18 16:00:27', 1, '20% off on your first order with Twin A Apparels', '2026-11-14 12:20:43', '2026-11-14 12:20:43'),
(2, 'TWINA100', 'PERCENT', 100.00, 0.00, NULL, 5000, 0, '2026-11-18 16:00:27', '2027-11-18 16:00:27', 1, 'Flat ₹100 off on all orders above ₹1499', '2026-11-14 12:20:43', '2026-11-14 12:20:43');

-- --------------------------------------------------------

--
-- Table structure for table `customeraddresses`
--

CREATE TABLE `customeraddresses` (
  `id` int(11) NOT NULL,
  `customerId` int(11) NOT NULL,
  `label` varchar(40) NOT NULL DEFAULT 'Home',
  `name` varchar(120) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `email` varchar(180) NOT NULL DEFAULT '',
  `address` varchar(255) NOT NULL,
  `addressLine2` varchar(255) NOT NULL DEFAULT '',
  `landmark` varchar(120) NOT NULL DEFAULT '',
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `pincode` varchar(20) NOT NULL,
  `country` varchar(100) NOT NULL,
  `isDefault` tinyint(1) NOT NULL DEFAULT 0,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `customeraddresses`
--

INSERT INTO `customeraddresses` (`id`, `customerId`, `label`, `name`, `phone`, `email`, `address`, `addressLine2`, `landmark`, `city`, `state`, `pincode`, `country`, `isDefault`, `createdAt`, `updatedAt`) VALUES
(1, 120001, 'Home', 'Harish', '+916382488167', 'harish05082004@gmail.com', '2/306, Blue Hills Avenue,Annur Road', '', '', 'Mettupalayam', 'Tamil Nadu', '641104', 'India', 1, '2026-12-09 12:18:48', '2026-12-09 12:18:48'),
(2, 120001, 'Home', 'Harish', '+916382488167', 'harish05082004@gmail.com', '2/306, Blue Hills Avenue,Annur Road', '', '', 'Mettupalayam', 'Tamil Nadu', '641104', 'India', 0, '2026-12-09 12:26:22', '2026-12-09 12:26:22');

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `id` int(11) NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(180) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `avatar` varchar(500) DEFAULT NULL,
  `address` longtext DEFAULT NULL CHECK (json_valid(`address`)),
  `isActive` tinyint(1) DEFAULT 1,
  `referralCode` varchar(20) DEFAULT NULL,
  `preferredCurrency` varchar(5) DEFAULT 'INR',
  `whatsappOptIn` tinyint(1) DEFAULT 0,
  `passwordResetToken` varchar(128) DEFAULT NULL,
  `passwordResetExpiry` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`id`, `name`, `email`, `password`, `phone`, `avatar`, `address`, `isActive`, `referralCode`, `preferredCurrency`, `whatsappOptIn`, `passwordResetToken`, `passwordResetExpiry`, `createdAt`, `updatedAt`) VALUES
(1, 'Priya Nair', 'priya.nair@gmail.com', '$2b$10$zDcL0IiqqEJHISILrWd8Ee48CzcFI.5WR8CfjL.h3zzf2PS9I.oEG', '9876543200', NULL, '{\"city\":\"Mumbai\",\"line1\":\"14 Palm Beach Road\",\"pincode\":\"400001\",\"state\":\"Maharashtra\"}', 1, 'PRIYA001', 'INR', 1, NULL, NULL, '2026-11-14 12:20:42', '2026-11-14 12:20:42'),
(2, 'Aisha Sharma', 'aisha.sharma@outlook.com', '$2b$10$olFBJaPPCXVJliBdd/Q2X.dsE0ZxM.in9dF5bvjIN8ABEJSWxnDz2', '9765432100', NULL, '{\"city\":\"Delhi\",\"line1\":\"22 Rajpur Road\",\"pincode\":\"110001\",\"state\":\"Delhi\"}', 1, 'AISHA002', 'INR', 0, NULL, NULL, '2026-11-14 12:20:42', '2026-11-14 12:20:42'),
(3, 'Kavya Reddy', 'kavya.reddy@yahoo.com', '$2b$10$hRvXx2naAQNrIF6h1P/QYeNnHxBWWzGXYCjAysNxTcryBZD6Kv/QW', '9654321000', NULL, '{\"city\":\"Hyderabad\",\"line1\":\"5 Jubilee Hills\",\"pincode\":\"500033\",\"state\":\"Telangana\"}', 1, 'KAVYA003', 'INR', 1, NULL, NULL, '2026-11-14 12:20:42', '2026-11-14 12:20:42'),
(4, 'Sunita Patel', 'sunita.patel@gmail.com', '$2b$10$4VdbCHG/V9LwDoAnW3CyLOFnr2cM.93Cwiet/gvg2OFKedxyqs/Uu', '9543210900', NULL, '{\"city\":\"Ahmedabad\",\"line1\":\"9 Paldi\",\"pincode\":\"380007\",\"state\":\"Gujarat\"}', 1, 'SUNIT004', 'INR', 1, NULL, NULL, '2026-11-14 12:20:42', '2026-11-14 12:20:42'),
(5, 'Nisha Menon', 'nisha.menon@gmail.com', '$2b$10$avLTKiuioVprMw/nOAXn2.BMHvQ5.1SuK1fumdj5ZUXHq/PC6vFl6', '9432109800', NULL, '{\"city\":\"Kochi\",\"line1\":\"3 Marine Drive\",\"pincode\":\"682001\",\"state\":\"Kerala\"}', 1, 'NISHA005', 'INR', 0, NULL, NULL, '2026-11-14 12:20:42', '2026-11-14 12:20:42'),
(120001, 'Harish', 'harish05082004@gmail.com', '$2b$12$c9JOhJ4bNDLCh1kVWHrPHOZ6P2TNEWfNQSYKo3g5V/ziH8YHAx7a6', '+916382488167', NULL, '{\"fullName\":\"Harish\",\"phone\":\"+916382488167\",\"email\":\"harish05082004@gmail.com\",\"address\":\"2/306, Blue Hills Avenue,Annur Road\",\"city\":\"Mettupalayam\",\"state\":\"Tamil Nadu\",\"pincode\":\"641104\",\"country\":\"India\"}', 1, '9B3B3CC1', 'INR', 0, NULL, NULL, '2026-12-07 12:16:39', '2026-12-09 12:18:48');

-- --------------------------------------------------------

--
-- Table structure for table `inventorymovementlogs`
--

CREATE TABLE `inventorymovementlogs` (
  `id` int(11) NOT NULL,
  `productId` int(11) NOT NULL,
  `variantId` int(11) DEFAULT NULL,
  `orderId` int(11) DEFAULT NULL,
  `quantity` int(11) NOT NULL,
  `type` enum('ORDER_DEDUCTION','ORDER_CANCEL_RESTOCK','MANUAL_ADJUSTMENT','RETURN_RESTOCK','REFUND_OOS') NOT NULL,
  `reason` text DEFAULT NULL,
  `adminUserId` int(11) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `inventorymovementlogs`
--

INSERT INTO `inventorymovementlogs` (`id`, `productId`, `variantId`, `orderId`, `quantity`, `type`, `reason`, `adminUserId`, `createdAt`, `updatedAt`) VALUES
(1, 10, NULL, 4, -1, 'ORDER_DEDUCTION', 'razorpay payment confirmation: pay_U0kqIGN2fAUw8z', NULL, '2026-11-16 06:52:56', '2026-11-16 06:52:56'),
(2, 8, NULL, 5, -2, 'ORDER_DEDUCTION', 'razorpay payment confirmation: pay_U0ktqRyhHnLKtr', NULL, '2026-11-16 06:56:19', '2026-11-16 06:56:19'),
(3, 25, NULL, 6, -2, 'ORDER_DEDUCTION', 'COD Order placement: TA4F623E43', NULL, '2026-11-16 07:37:32', '2026-11-16 07:37:32'),
(4, 27, NULL, 6, -1, 'ORDER_DEDUCTION', 'COD Order placement: TA4F623E43', NULL, '2026-11-16 07:37:32', '2026-11-16 07:37:32'),
(5, 29, NULL, 6, -1, 'ORDER_DEDUCTION', 'COD Order placement: TA4F623E43', NULL, '2026-11-16 07:37:32', '2026-11-16 07:37:32'),
(6, 25, NULL, 7, -2, 'ORDER_DEDUCTION', 'COD Order placement: TA2BBB0796', NULL, '2026-11-16 07:38:37', '2026-11-16 07:38:37'),
(7, 27, NULL, 7, -1, 'ORDER_DEDUCTION', 'COD Order placement: TA2BBB0796', NULL, '2026-11-16 07:38:37', '2026-11-16 07:38:37'),
(8, 29, NULL, 7, -1, 'ORDER_DEDUCTION', 'COD Order placement: TA2BBB0796', NULL, '2026-11-16 07:38:37', '2026-11-16 07:38:37'),
(9, 25, NULL, 8, -2, 'ORDER_DEDUCTION', 'COD Order placement: TA2A1BE923', NULL, '2026-11-16 07:39:54', '2026-11-16 07:39:54'),
(10, 27, NULL, 8, -1, 'ORDER_DEDUCTION', 'COD Order placement: TA2A1BE923', NULL, '2026-11-16 07:39:54', '2026-11-16 07:39:54'),
(11, 29, NULL, 8, -1, 'ORDER_DEDUCTION', 'COD Order placement: TA2A1BE923', NULL, '2026-11-16 07:39:54', '2026-11-16 07:39:54'),
(12, 29, NULL, 9, -1, 'ORDER_DEDUCTION', 'razorpay payment confirmation: pay_U0nbPseSYToUe4', NULL, '2026-11-16 09:35:01', '2026-11-16 09:35:01'),
(13, 15, NULL, 10, -1, 'ORDER_DEDUCTION', 'razorpay payment confirmation: pay_U0oArnVnBvhEoW', NULL, '2026-11-16 10:08:39', '2026-11-16 10:08:39'),
(90002, 6, 1, 120001, -1, 'ORDER_DEDUCTION', 'razorpay payment confirmation (checkout): pay_U9wuLV4zLtCpjQ', NULL, '2026-12-09 12:32:11', '2026-12-09 12:32:11');

-- --------------------------------------------------------

--
-- Table structure for table `marketingmessages`
--

CREATE TABLE `marketingmessages` (
  `id` int(11) NOT NULL,
  `message` varchar(500) NOT NULL,
  `position` int(11) DEFAULT 0,
  `isActive` tinyint(1) DEFAULT 1,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `marketingmessages`
--

INSERT INTO `marketingmessages` (`id`, `message`, `position`, `isActive`, `createdAt`, `updatedAt`) VALUES
(1, 'Colour Lock Technology\n', 1, 1, '2026-11-14 12:20:42', '2026-11-23 05:01:08'),
(2, 'Antibacterial Fabric', 2, 1, '2026-11-14 12:20:42', '2026-11-20 07:50:00'),
(3, '3X Cooling', 3, 1, '2026-11-14 12:20:42', '2026-11-20 07:50:08'),
(150001, 'Water Repellent Finish', 4, 1, '2026-11-20 07:50:20', '2026-11-23 05:01:16'),
(150002, 'Yan Dyed\n', 5, 1, '2026-11-20 07:50:29', '2026-11-20 07:50:29'),
(150003, 'Spun shades Threads', 6, 1, '2026-11-20 07:50:38', '2026-11-20 07:50:38'),
(150004, 'Italian Feel\n', 7, 1, '2026-11-20 07:50:46', '2026-11-23 05:01:23'),
(150005, '4 way stretch Scrubs', 8, 1, '2026-11-20 07:50:53', '2026-11-20 07:50:53');

-- --------------------------------------------------------

--
-- Table structure for table `orderitems`
--

CREATE TABLE `orderitems` (
  `id` int(11) NOT NULL,
  `orderId` int(11) NOT NULL,
  `productId` int(11) DEFAULT NULL,
  `variantId` int(11) DEFAULT NULL,
  `productName` varchar(200) NOT NULL,
  `productImage` varchar(500) DEFAULT NULL,
  `quantity` int(11) NOT NULL,
  `unitPrice` decimal(10,2) NOT NULL,
  `totalPrice` decimal(10,2) NOT NULL,
  `selectedVariant` longtext DEFAULT NULL CHECK (json_valid(`selectedVariant`)),
  `embroidery` longtext DEFAULT NULL CHECK (json_valid(`embroidery`)),
  `gstRate` varchar(20) DEFAULT '0%',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `orderitems`
--

INSERT INTO `orderitems` (`id`, `orderId`, `productId`, `variantId`, `productName`, `productImage`, `quantity`, `unitPrice`, `totalPrice`, `selectedVariant`, `embroidery`, `gstRate`, `createdAt`, `updatedAt`) VALUES
(1, 1, NULL, NULL, 'Emerald Silk Kaftan', 'https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?w=600', 1, 4999.00, 4999.00, '{}', NULL, '0%', '2026-11-14 12:20:42', '2026-11-16 04:49:27'),
(2, 2, NULL, NULL, 'Rose Gold Lehenga Set', 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600', 1, 18999.00, 18999.00, '{}', NULL, '0%', '2026-11-14 12:20:42', '2026-11-16 04:48:28'),
(3, 3, NULL, NULL, 'Midnight Navy Anarkali', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600', 1, 7499.00, 7499.00, '{}', NULL, '0%', '2026-11-14 12:20:42', '2026-11-16 04:48:22'),
(4, 4, 10, NULL, 'ANR Doctor\'s Full-Length Consultation Lab Coat', '/uploads/products/b0d9e7dd-3ea8-41be-b5d6-c7bab520b782.jpg', 1, 1399.00, 1399.00, '{\"Color\":\"Clinical White\",\"Size\":\"M\"}', NULL, '0%', '2026-11-16 06:52:31', '2026-11-16 06:52:31'),
(5, 5, 8, NULL, 'ANR Men\'s Multi-Pocket Cargo Scrub Set', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 2, 1449.00, 2898.00, '{\"Color\":\"Navy Blue\",\"Size\":\"M\"}', NULL, '0%', '2026-11-16 06:55:55', '2026-11-16 06:55:55'),
(6, 6, 25, NULL, 'ANR Operation Theatre Surgical Patient Gown', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 2, 799.00, 1598.00, '{\"Color\":\"Ceil Blue\",\"Size\":\"L\",\"customEmbroidery\":\"{\\\"doctorName\\\":\\\"Dr. Priya Sharma, MS\\\",\\\"designation\\\":\\\"Dept. of Pediatric Surgery\\\",\\\"threadColor\\\":\\\"Medical Gold\\\",\\\"placement\\\":\\\"right-chest\\\",\\\"hasLogo\\\":true,\\\"logoUrl\\\":\\\"/uploads/embroidery/793d3071-2043-422d-8356-bebec0095ddd.png\\\",\\\"logoFileName\\\":\\\"fortis_cardiac_crest.png\\\",\\\"price\\\":250}\"}', '{\"doctorName\":\"Dr. Priya Sharma, MS\",\"designation\":\"Dept. of Pediatric Surgery\",\"threadColor\":\"Medical Gold\",\"placement\":\"right-chest\",\"hasLogo\":true,\"logoUrl\":\"/uploads/embroidery/793d3071-2043-422d-8356-bebec0095ddd.png\",\"logoFileName\":\"fortis_cardiac_crest.png\",\"price\":250}', '0%', '2026-11-16 07:37:32', '2026-11-16 07:37:32'),
(7, 6, 27, NULL, 'ANR Two-Piece Patient Pant & Shirt Set (Hospital Ward)', '/uploads/products/134dab72-ffc4-47d5-b650-7ad6d5539810.jpg', 1, 1049.00, 1049.00, '{\"Color\":\"Hospital Green\",\"Size\":\"XL\",\"customEmbroidery\":\"{\\\"doctorName\\\":\\\"Dr. Ramesh Kumar\\\",\\\"designation\\\":\\\"Critical Care ICU\\\",\\\"threadColor\\\":\\\"Silver Gray\\\",\\\"placement\\\":\\\"right-sleeve\\\",\\\"hasLogo\\\":true,\\\"logoUrl\\\":\\\"/uploads/embroidery/4eb6ee25-f187-4f04-b1c4-6fa9b933cb4a.png\\\",\\\"logoFileName\\\":\\\"manipal_specialty_crest.png\\\",\\\"price\\\":250}\"}', '{\"doctorName\":\"Dr. Ramesh Kumar\",\"designation\":\"Critical Care ICU\",\"threadColor\":\"Silver Gray\",\"placement\":\"right-sleeve\",\"hasLogo\":true,\"logoUrl\":\"/uploads/embroidery/4eb6ee25-f187-4f04-b1c4-6fa9b933cb4a.png\",\"logoFileName\":\"manipal_specialty_crest.png\",\"price\":250}', '0%', '2026-11-16 07:37:32', '2026-11-16 07:37:32'),
(8, 6, 29, NULL, 'ANR Maternity & Nursing Patient Gown', '/uploads/products/anr-p77-maternity-gown-main.jpg', 1, 779.00, 779.00, '{\"Color\":\"Navy Blue\",\"Size\":\"M\",\"customEmbroidery\":\"{\\\"doctorName\\\":\\\"Dr. Arjun Mehta, MD\\\",\\\"designation\\\":\\\"Chief of Cardiology\\\",\\\"threadColor\\\":\\\"Clinical White\\\",\\\"placement\\\":\\\"left-chest\\\",\\\"hasLogo\\\":true,\\\"logoUrl\\\":\\\"/uploads/embroidery/27fce8b3-21cc-4581-a4a8-42e298f96316.png\\\",\\\"logoFileName\\\":\\\"apollo_hospital_crest.png\\\",\\\"price\\\":250}\"}', '{\"doctorName\":\"Dr. Arjun Mehta, MD\",\"designation\":\"Chief of Cardiology\",\"threadColor\":\"Clinical White\",\"placement\":\"left-chest\",\"hasLogo\":true,\"logoUrl\":\"/uploads/embroidery/27fce8b3-21cc-4581-a4a8-42e298f96316.png\",\"logoFileName\":\"apollo_hospital_crest.png\",\"price\":250}', '0%', '2026-11-16 07:37:32', '2026-11-16 07:37:32'),
(9, 7, 25, NULL, 'ANR Operation Theatre Surgical Patient Gown', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 2, 799.00, 1598.00, '{\"Color\":\"Ceil Blue\",\"Size\":\"L\",\"customEmbroidery\":\"{\\\"doctorName\\\":\\\"Dr. Priya Sharma, MS\\\",\\\"designation\\\":\\\"Dept. of Pediatric Surgery\\\",\\\"threadColor\\\":\\\"Medical Gold\\\",\\\"placement\\\":\\\"right-chest\\\",\\\"hasLogo\\\":true,\\\"logoUrl\\\":\\\"/uploads/embroidery/93084a95-0b4b-47ba-8bbb-2b3ecc3ed6fd.png\\\",\\\"logoFileName\\\":\\\"fortis_cardiac_crest.png\\\",\\\"price\\\":250}\"}', '{\"doctorName\":\"Dr. Priya Sharma, MS\",\"designation\":\"Dept. of Pediatric Surgery\",\"threadColor\":\"Medical Gold\",\"placement\":\"right-chest\",\"hasLogo\":true,\"logoUrl\":\"/uploads/embroidery/93084a95-0b4b-47ba-8bbb-2b3ecc3ed6fd.png\",\"logoFileName\":\"fortis_cardiac_crest.png\",\"price\":250}', '0%', '2026-11-16 07:38:37', '2026-11-16 07:38:37'),
(10, 7, 27, NULL, 'ANR Two-Piece Patient Pant & Shirt Set (Hospital Ward)', '/uploads/products/134dab72-ffc4-47d5-b650-7ad6d5539810.jpg', 1, 1049.00, 1049.00, '{\"Color\":\"Hospital Green\",\"Size\":\"XL\",\"customEmbroidery\":\"{\\\"doctorName\\\":\\\"Dr. Ramesh Kumar\\\",\\\"designation\\\":\\\"Critical Care ICU\\\",\\\"threadColor\\\":\\\"Silver Gray\\\",\\\"placement\\\":\\\"right-sleeve\\\",\\\"hasLogo\\\":true,\\\"logoUrl\\\":\\\"/uploads/embroidery/ceffe5b6-b02a-4fa4-9405-b99f4e936211.png\\\",\\\"logoFileName\\\":\\\"manipal_specialty_crest.png\\\",\\\"price\\\":250}\"}', '{\"doctorName\":\"Dr. Ramesh Kumar\",\"designation\":\"Critical Care ICU\",\"threadColor\":\"Silver Gray\",\"placement\":\"right-sleeve\",\"hasLogo\":true,\"logoUrl\":\"/uploads/embroidery/ceffe5b6-b02a-4fa4-9405-b99f4e936211.png\",\"logoFileName\":\"manipal_specialty_crest.png\",\"price\":250}', '0%', '2026-11-16 07:38:37', '2026-11-16 07:38:37'),
(11, 7, 29, NULL, 'ANR Maternity & Nursing Patient Gown', '/uploads/products/anr-p77-maternity-gown-main.jpg', 1, 779.00, 779.00, '{\"Color\":\"Navy Blue\",\"Size\":\"M\",\"customEmbroidery\":\"{\\\"doctorName\\\":\\\"Dr. Arjun Mehta, MD\\\",\\\"designation\\\":\\\"Chief of Cardiology\\\",\\\"threadColor\\\":\\\"Clinical White\\\",\\\"placement\\\":\\\"left-chest\\\",\\\"hasLogo\\\":true,\\\"logoUrl\\\":\\\"/uploads/embroidery/78f5e4a3-0749-4773-a664-cb03819ad4b7.png\\\",\\\"logoFileName\\\":\\\"apollo_hospital_crest.png\\\",\\\"price\\\":250}\"}', '{\"doctorName\":\"Dr. Arjun Mehta, MD\",\"designation\":\"Chief of Cardiology\",\"threadColor\":\"Clinical White\",\"placement\":\"left-chest\",\"hasLogo\":true,\"logoUrl\":\"/uploads/embroidery/78f5e4a3-0749-4773-a664-cb03819ad4b7.png\",\"logoFileName\":\"apollo_hospital_crest.png\",\"price\":250}', '0%', '2026-11-16 07:38:37', '2026-11-16 07:38:37'),
(12, 8, 25, NULL, 'ANR Operation Theatre Surgical Patient Gown', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 2, 799.00, 1598.00, '{\"Color\":\"Ceil Blue\",\"Size\":\"L\",\"customEmbroidery\":\"{\\\"doctorName\\\":\\\"Dr. Priya Sharma, MS\\\",\\\"designation\\\":\\\"Dept. of Pediatric Surgery\\\",\\\"threadColor\\\":\\\"Medical Gold\\\",\\\"placement\\\":\\\"right-chest\\\",\\\"hasLogo\\\":true,\\\"logoUrl\\\":\\\"/uploads/embroidery/1d7888b3-9be0-4f70-a057-59a62a001ee4.png\\\",\\\"logoFileName\\\":\\\"fortis_cardiac_crest.png\\\",\\\"price\\\":250}\"}', '{\"designation\":\"Dept. of Pediatric Surgery\",\"doctorName\":\"Dr. Priya Sharma, MS\",\"hasLogo\":true,\"logoFileName\":\"fortis_cardiac_crest.png\",\"logoUrl\":\"/uploads/embroidery/1d7888b3-9be0-4f70-a057-59a62a001ee4.png\",\"placement\":\"right-chest\",\"price\":250,\"threadColor\":\"Medical Gold\"}', '0%', '2026-11-16 07:39:54', '2026-11-16 07:39:54'),
(13, 8, 27, NULL, 'ANR Two-Piece Patient Pant & Shirt Set (Hospital Ward)', '/uploads/products/134dab72-ffc4-47d5-b650-7ad6d5539810.jpg', 1, 1049.00, 1049.00, '{\"Color\":\"Hospital Green\",\"Size\":\"XL\",\"customEmbroidery\":\"{\\\"doctorName\\\":\\\"Dr. Ramesh Kumar\\\",\\\"designation\\\":\\\"Critical Care ICU\\\",\\\"threadColor\\\":\\\"Silver Gray\\\",\\\"placement\\\":\\\"right-sleeve\\\",\\\"hasLogo\\\":true,\\\"logoUrl\\\":\\\"/uploads/embroidery/6be84528-e430-4085-8b8a-58491f7a2d8a.png\\\",\\\"logoFileName\\\":\\\"manipal_specialty_crest.png\\\",\\\"price\\\":250}\"}', '{\"designation\":\"Critical Care ICU\",\"doctorName\":\"Dr. Ramesh Kumar\",\"hasLogo\":true,\"logoFileName\":\"manipal_specialty_crest.png\",\"logoUrl\":\"/uploads/embroidery/6be84528-e430-4085-8b8a-58491f7a2d8a.png\",\"placement\":\"right-sleeve\",\"price\":250,\"threadColor\":\"Silver Gray\"}', '0%', '2026-11-16 07:39:54', '2026-11-16 07:39:54'),
(14, 8, 29, NULL, 'ANR Maternity & Nursing Patient Gown', '/uploads/products/anr-p77-maternity-gown-main.jpg', 1, 779.00, 779.00, '{\"Color\":\"Navy Blue\",\"Size\":\"M\",\"customEmbroidery\":\"{\\\"doctorName\\\":\\\"Dr. Arjun Mehta, MD\\\",\\\"designation\\\":\\\"Chief of Cardiology\\\",\\\"threadColor\\\":\\\"Clinical White\\\",\\\"placement\\\":\\\"left-chest\\\",\\\"hasLogo\\\":true,\\\"logoUrl\\\":\\\"/uploads/embroidery/173775fb-a250-4d11-a63b-f150e201b446.png\\\",\\\"logoFileName\\\":\\\"apollo_hospital_crest.png\\\",\\\"price\\\":250}\"}', '{\"designation\":\"Chief of Cardiology\",\"doctorName\":\"Dr. Arjun Mehta, MD\",\"hasLogo\":true,\"logoFileName\":\"apollo_hospital_crest.png\",\"logoUrl\":\"/uploads/embroidery/173775fb-a250-4d11-a63b-f150e201b446.png\",\"placement\":\"left-chest\",\"price\":250,\"threadColor\":\"Clinical White\"}', '0%', '2026-11-16 07:39:54', '2026-11-16 07:39:54'),
(15, 9, 29, NULL, 'ANR Maternity & Nursing Patient Gown', '/uploads/products/anr-p77-maternity-gown-main.jpg', 1, 929.00, 929.00, '{\"Color\":\"Ceil Blue\",\"Pocket\":\"3 Pocket\",\"Size\":\"S\",\"customEmbroidery\":\"{\\\"doctorName\\\":\\\"sample\\\",\\\"designation\\\":\\\"sample\\\",\\\"threadColor\\\":\\\"Clinical White\\\",\\\"placement\\\":\\\"right-chest\\\",\\\"hasLogo\\\":true,\\\"logoUrl\\\":\\\"/uploads/embroidery/907a5eff-0889-4786-b040-0eaf44cfa2dc.jpg\\\",\\\"logoFileName\\\":\\\"96085566-fa1f-42f9-bddb-5d2a7e8ef374.jpg\\\",\\\"price\\\":400}\"}', '{\"designation\":\"sample\",\"doctorName\":\"sample\",\"hasLogo\":true,\"logoFileName\":\"96085566-fa1f-42f9-bddb-5d2a7e8ef374.jpg\",\"logoUrl\":\"/uploads/embroidery/907a5eff-0889-4786-b040-0eaf44cfa2dc.jpg\",\"placement\":\"right-chest\",\"price\":400,\"threadColor\":\"Clinical White\"}', '0%', '2026-11-16 09:34:28', '2026-11-16 09:34:28'),
(16, 10, 15, NULL, 'ANR Women\'s Cooling Moisture-Wicking Base Layer', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 1, 1149.00, 1149.00, '{\"Color\":\"Clinical White\",\"Size\":\"2XL\",\"customEmbroidery\":\"{\\\"doctorName\\\":\\\"sample\\\",\\\"designation\\\":\\\"sample\\\",\\\"threadColor\\\":\\\"Medical Gold\\\",\\\"placement\\\":\\\"right-chest\\\",\\\"hasLogo\\\":true,\\\"logoUrl\\\":\\\"/uploads/embroidery/cd8a6f20-f325-47cc-b588-66847c8053e3.jpg\\\",\\\"logoFileName\\\":\\\"134dab72-ffc4-47d5-b650-7ad6d5539810.jpg\\\",\\\"price\\\":400}\"}', '{\"designation\":\"sample\",\"doctorName\":\"sample\",\"hasLogo\":true,\"logoFileName\":\"134dab72-ffc4-47d5-b650-7ad6d5539810.jpg\",\"logoUrl\":\"/uploads/embroidery/cd8a6f20-f325-47cc-b588-66847c8053e3.jpg\",\"placement\":\"right-chest\",\"price\":400,\"threadColor\":\"Medical Gold\"}', '0%', '2026-11-16 10:08:03', '2026-11-16 10:08:03'),
(120001, 120001, 6, 1, 'ANR Classic Unisex 5-Pocket Scrub Suit', '/uploads/products/anr-p63-classic-scrub-main.jpg', 1, 1299.00, 1299.00, '{\"Color\":\"Royal Blue\",\"Size\":\"S\"}', NULL, '0%', '2026-12-09 12:26:22', '2026-12-09 12:26:22');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `orderNumber` varchar(30) NOT NULL,
  `customerId` int(11) DEFAULT NULL,
  `sessionId` varchar(100) DEFAULT NULL,
  `couponId` int(11) DEFAULT NULL,
  `status` enum('PENDING_PAYMENT','PAID','PAYMENT_RECEIVED_STOCK_FAILED','PENDING','CONFIRMED','PROCESSING','SHIPPED','OUT_FOR_DELIVERY','DELIVERED','CANCELLED','REFUNDED','EXPIRED') DEFAULT 'PENDING_PAYMENT',
  `paymentStatus` enum('UNPAID','PAID','PARTIAL','REFUNDED') DEFAULT 'UNPAID',
  `paymentMethod` varchar(50) DEFAULT NULL,
  `paymentGatewayRef` varchar(100) DEFAULT NULL,
  `razorpay_payment_id` varchar(100) DEFAULT NULL,
  `razorpay_order_id` varchar(100) DEFAULT NULL,
  `razorpay_signature` varchar(255) DEFAULT NULL,
  `inventoryProcessed` tinyint(1) NOT NULL DEFAULT 0,
  `subtotal` decimal(12,2) NOT NULL,
  `discountAmount` decimal(12,2) DEFAULT 0.00,
  `couponDiscount` decimal(12,2) DEFAULT 0.00,
  `shippingAmount` decimal(12,2) DEFAULT 0.00,
  `taxAmount` decimal(12,2) DEFAULT 0.00,
  `taxRate` decimal(5,2) DEFAULT 0.00,
  `totalAmount` decimal(12,2) NOT NULL,
  `currency` varchar(5) DEFAULT 'INR',
  `shippingAddress` longtext NOT NULL CHECK (json_valid(`shippingAddress`)),
  `billingAddress` longtext DEFAULT NULL CHECK (json_valid(`billingAddress`)),
  `notes` text DEFAULT NULL,
  `trackingNumber` varchar(80) DEFAULT NULL,
  `trackingUrl` varchar(500) DEFAULT NULL,
  `estimatedDelivery` datetime DEFAULT NULL,
  `deliveredAt` datetime DEFAULT NULL,
  `isFraudFlagged` tinyint(1) DEFAULT 0,
  `invoicePath` varchar(500) DEFAULT NULL,
  `statusTimeline` longtext DEFAULT NULL CHECK (json_valid(`statusTimeline`)),
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `shiprocketOrderId` varchar(40) DEFAULT NULL,
  `shiprocketShipmentId` varchar(40) DEFAULT NULL,
  `awbCode` varchar(80) DEFAULT NULL,
  `courierName` varchar(120) DEFAULT NULL,
  `labelUrl` varchar(600) DEFAULT NULL,
  `shipmentStatus` varchar(80) DEFAULT NULL,
  `shippedAt` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `orderNumber`, `customerId`, `sessionId`, `couponId`, `status`, `paymentStatus`, `paymentMethod`, `paymentGatewayRef`, `razorpay_payment_id`, `razorpay_order_id`, `razorpay_signature`, `inventoryProcessed`, `subtotal`, `discountAmount`, `couponDiscount`, `shippingAmount`, `taxAmount`, `taxRate`, `totalAmount`, `currency`, `shippingAddress`, `billingAddress`, `notes`, `trackingNumber`, `trackingUrl`, `estimatedDelivery`, `deliveredAt`, `isFraudFlagged`, `invoicePath`, `statusTimeline`, `createdAt`, `updatedAt`, `shiprocketOrderId`, `shiprocketShipmentId`, `awbCode`, `courierName`, `labelUrl`, `shipmentStatus`, `shippedAt`) VALUES
(1, 'TA1BB5DA66', 1, NULL, NULL, 'CONFIRMED', 'PAID', 'Razorpay Secure Online', NULL, NULL, NULL, NULL, 0, 4999.00, 0.00, 0.00, 0.00, 900.00, 0.00, 4999.00, 'INR', '{\"line1\":\"14 Palm Beach Road\",\"city\":\"Mumbai\",\"state\":\"Maharashtra\",\"pincode\":\"400001\"}', NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, '{\"CONFIRMED\":\"2026-11-14T12:20:42.906Z\"}', '2026-11-14 12:20:42', '2026-11-14 12:20:42', NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(2, 'TA3D1243D2', 2, NULL, NULL, 'DELIVERED', 'PAID', 'Cash on Delivery (COD)', NULL, NULL, NULL, NULL, 0, 18999.00, 0.00, 0.00, 0.00, 3420.00, 0.00, 18999.00, 'INR', '{\"line1\":\"22 Rajpur Road\",\"city\":\"Delhi\",\"state\":\"Delhi\",\"pincode\":\"110001\"}', NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, '{\"CONFIRMED\":\"2026-11-14T12:20:42.949Z\",\"DELIVERED\":\"2026-11-14T12:20:42.949Z\"}', '2026-11-14 12:20:42', '2026-11-14 12:20:42', NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(3, 'TA758FAAFA', 3, NULL, NULL, 'PROCESSING', 'PAID', 'Razorpay Secure Online', NULL, NULL, NULL, NULL, 0, 7499.00, 0.00, 0.00, 0.00, 1350.00, 0.00, 7499.00, 'INR', '{\"line1\":\"5 Jubilee Hills\",\"city\":\"Hyderabad\",\"state\":\"Telangana\",\"pincode\":\"500033\"}', NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, '{\"CONFIRMED\":\"2026-11-14T11:20:42.970Z\",\"PROCESSING\":\"2026-11-14T12:20:42.970Z\"}', '2026-11-14 12:20:42', '2026-11-14 12:20:42', NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(4, 'TAB459AD9F', NULL, 'sess_6e3eee20-0e2e-4fd4-98a7-605a8ce51ff8', NULL, 'PAID', 'PAID', 'Razorpay Secure Online', 'order_U0kq9RytLsCjX1', 'pay_U0kqIGN2fAUw8z', 'order_U0kq9RytLsCjX1', 'dc26ad1fa07ea23ff5bc1f3d33d0330c18e1a43d3bd522ca0fced43a7fa440ef', 1, 1399.00, 0.00, 0.00, 99.00, 0.00, 0.00, 1498.00, 'INR', '{\"addressLine\":\"2/306, Blue Hills Avenue,Annur Road\",\"addressLine1\":\"2/306, Blue Hills Avenue,Annur Road\",\"city\":\"Mettupalayam\",\"email\":\"harish05082004@gmail.com\",\"hospitalName\":\"sample\",\"name\":\"Harish\",\"phone\":\"+916382488167\",\"pincode\":\"641104\",\"postalCode\":\"641104\",\"state\":\"Tamil Nadu\"}', '{\"addressLine\":\"2/306, Blue Hills Avenue,Annur Road\",\"addressLine1\":\"2/306, Blue Hills Avenue,Annur Road\",\"city\":\"Mettupalayam\",\"email\":\"harish05082004@gmail.com\",\"hospitalName\":\"sample\",\"name\":\"Harish\",\"phone\":\"+916382488167\",\"pincode\":\"641104\",\"postalCode\":\"641104\",\"state\":\"Tamil Nadu\"}', 'Facility: sample', NULL, NULL, NULL, NULL, 0, NULL, '{\"CONFIRMED\":\"2026-11-16T06:52:56.452Z\",\"PAID\":\"2026-11-16T06:52:56.452Z\",\"PENDING\":\"2026-11-16T06:52:31.670Z\",\"PENDING_PAYMENT\":\"2026-11-16T06:52:31.670Z\"}', '2026-11-16 06:52:31', '2026-11-16 06:52:56', NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(5, 'TA689CEB36', NULL, 'sess_6e3eee20-0e2e-4fd4-98a7-605a8ce51ff8', NULL, 'PAID', 'PAID', 'Razorpay Secure Online', 'order_U0ktjLbw768ftc', 'pay_U0ktqRyhHnLKtr', 'order_U0ktjLbw768ftc', '6c610d748f66bb047810651187b95dda40ce41768fce43c15bad004ca17768d0', 1, 2898.00, 0.00, 0.00, 0.00, 0.00, 0.00, 2898.00, 'INR', '{\"addressLine\":\"2/306, Blue Hills Avenue,Annur Road\",\"addressLine1\":\"2/306, Blue Hills Avenue,Annur Road\",\"city\":\"Mettupalayam\",\"email\":\"harish05082004@gmail.com\",\"hospitalName\":\"sample\",\"name\":\"Harish\",\"phone\":\"+916382488167\",\"pincode\":\"641104\",\"postalCode\":\"641104\",\"state\":\"Tamil Nadu\"}', '{\"addressLine\":\"2/306, Blue Hills Avenue,Annur Road\",\"addressLine1\":\"2/306, Blue Hills Avenue,Annur Road\",\"city\":\"Mettupalayam\",\"email\":\"harish05082004@gmail.com\",\"gstin\":\"29AAAA02SFDSNJF\",\"hospitalName\":\"sample\",\"legalEntityName\":\"sample\",\"name\":\"Harish\",\"phone\":\"+916382488167\",\"pincode\":\"641104\",\"postalCode\":\"641104\",\"state\":\"Tamil Nadu\"}', 'Facility: sample', NULL, NULL, NULL, NULL, 0, NULL, '{\"CONFIRMED\":\"2026-11-16T06:56:19.588Z\",\"PAID\":\"2026-11-16T06:56:19.588Z\",\"PENDING\":\"2026-11-16T06:55:55.518Z\",\"PENDING_PAYMENT\":\"2026-11-16T06:55:55.518Z\"}', '2026-11-16 06:55:55', '2026-11-16 06:56:19', NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(6, 'TA4F623E43', NULL, 'test-session-1794814652574', NULL, 'CONFIRMED', 'UNPAID', 'Cash on Delivery (COD)', NULL, NULL, NULL, NULL, 1, 3426.00, 0.00, 0.00, 0.00, 0.00, 0.00, 3426.00, 'INR', '{\"addressLine\":\"123 Greams Road\",\"city\":\"Chennai\",\"email\":\"doctor.test@anrhospital.com\",\"hospitalName\":\"Apollo Speciality Hospitals\",\"name\":\"Dr. Test Healthcare Facility\",\"phone\":\"9876543210\",\"pincode\":\"600006\",\"state\":\"Tamil Nadu\"}', '{\"addressLine\":\"123 Greams Road\",\"city\":\"Chennai\",\"email\":\"doctor.test@anrhospital.com\",\"hospitalName\":\"Apollo Speciality Hospitals\",\"name\":\"Dr. Test Healthcare Facility\",\"phone\":\"9876543210\",\"pincode\":\"600006\",\"state\":\"Tamil Nadu\"}', 'Urgent 3-Garment Custom Embroidery Verification', NULL, NULL, NULL, NULL, 0, NULL, '{\"CONFIRMED\":\"2026-11-16T07:37:32.681Z\",\"PENDING\":\"2026-11-16T07:37:32.681Z\"}', '2026-11-16 07:37:32', '2026-11-16 07:37:32', NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(7, 'TA2BBB0796', NULL, 'test-session-1794814717269', NULL, 'CONFIRMED', 'UNPAID', 'Cash on Delivery (COD)', NULL, NULL, NULL, NULL, 1, 3426.00, 0.00, 0.00, 0.00, 0.00, 0.00, 3426.00, 'INR', '{\"addressLine\":\"123 Greams Road\",\"city\":\"Chennai\",\"email\":\"doctor.test@anrhospital.com\",\"hospitalName\":\"Apollo Speciality Hospitals\",\"name\":\"Dr. Test Healthcare Facility\",\"phone\":\"9876543210\",\"pincode\":\"600006\",\"state\":\"Tamil Nadu\"}', '{\"addressLine\":\"123 Greams Road\",\"city\":\"Chennai\",\"email\":\"doctor.test@anrhospital.com\",\"hospitalName\":\"Apollo Speciality Hospitals\",\"name\":\"Dr. Test Healthcare Facility\",\"phone\":\"9876543210\",\"pincode\":\"600006\",\"state\":\"Tamil Nadu\"}', 'Urgent 3-Garment Custom Embroidery Verification', NULL, NULL, NULL, NULL, 0, NULL, '{\"CONFIRMED\":\"2026-11-16T07:38:37.324Z\",\"PENDING\":\"2026-11-16T07:38:37.324Z\"}', '2026-11-16 07:38:37', '2026-11-16 07:38:37', NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(8, 'TA2A1BE923', NULL, 'test-session-1794814794802', NULL, 'CONFIRMED', 'UNPAID', 'Cash on Delivery (COD)', NULL, NULL, NULL, NULL, 1, 3426.00, 0.00, 0.00, 0.00, 0.00, 0.00, 3426.00, 'INR', '{\"addressLine\":\"123 Greams Road\",\"city\":\"Chennai\",\"email\":\"doctor.test@anrhospital.com\",\"hospitalName\":\"Apollo Speciality Hospitals\",\"name\":\"Dr. Test Healthcare Facility\",\"phone\":\"9876543210\",\"pincode\":\"600006\",\"state\":\"Tamil Nadu\"}', '{\"addressLine\":\"123 Greams Road\",\"city\":\"Chennai\",\"email\":\"doctor.test@anrhospital.com\",\"hospitalName\":\"Apollo Speciality Hospitals\",\"name\":\"Dr. Test Healthcare Facility\",\"phone\":\"9876543210\",\"pincode\":\"600006\",\"state\":\"Tamil Nadu\"}', 'Urgent 3-Garment Custom Embroidery Verification', NULL, NULL, NULL, NULL, 0, NULL, '{\"CONFIRMED\":\"2026-11-16T07:39:54.892Z\",\"PENDING\":\"2026-11-16T07:39:54.892Z\"}', '2026-11-16 07:39:54', '2026-11-16 07:39:54', NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(9, 'TAB57E83D5', NULL, 'sess_6e3eee20-0e2e-4fd4-98a7-605a8ce51ff8', NULL, 'SHIPPED', 'PAID', 'Razorpay Secure Online', 'order_U0nbDbhP9zxW8q', 'pay_U0nbPseSYToUe4', 'order_U0nbDbhP9zxW8q', '120e488efcac116b3d65a191a5e8f5c003cb007bf599964a7783a8a0bc97c4dd', 1, 929.00, 0.00, 0.00, 99.00, 0.00, 0.00, 1028.00, 'INR', '{\"addressLine\":\"2/306, Blue Hills Avenue,Annur Road\",\"addressLine1\":\"2/306, Blue Hills Avenue,Annur Road\",\"city\":\"Mettupalayam\",\"email\":\"harish05082004@gmail.com\",\"hospitalName\":\"sample\",\"name\":\"Harish\",\"phone\":\"+916382488167\",\"pincode\":\"641104\",\"postalCode\":\"641104\",\"state\":\"Tamil Nadu\"}', '{\"addressLine\":\"2/306, Blue Hills Avenue,Annur Road\",\"addressLine1\":\"2/306, Blue Hills Avenue,Annur Road\",\"city\":\"Mettupalayam\",\"email\":\"harish05082004@gmail.com\",\"hospitalName\":\"sample\",\"name\":\"Harish\",\"phone\":\"+916382488167\",\"pincode\":\"641104\",\"postalCode\":\"641104\",\"state\":\"Tamil Nadu\"}', 'Facility: sample', NULL, NULL, NULL, NULL, 0, NULL, '{\"CONFIRMED\":\"2026-11-16T09:38:11.349Z\",\"PAID\":\"2026-11-16T09:35:01.871Z\",\"PENDING\":\"2026-11-16T09:34:28.031Z\",\"PENDING_PAYMENT\":\"2026-11-16T09:34:28.031Z\",\"PROCESSING\":\"2026-11-16T09:38:18.658Z\",\"SHIPPED\":\"2026-11-16T09:38:31.899Z\"}', '2026-11-16 09:34:28', '2026-11-16 09:38:31', NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(10, 'TAC768BB94', NULL, 'sess_6e3eee20-0e2e-4fd4-98a7-605a8ce51ff8', NULL, 'PAID', 'PAID', 'Razorpay Secure Online', 'order_U0oAhgvvXHEanE', 'pay_U0oArnVnBvhEoW', 'order_U0oAhgvvXHEanE', '834bb6606cb11d78c560d57e369865f7ac91492ec7bde1cee9b4ed6423f4d8ae', 1, 1149.00, 0.00, 0.00, 99.00, 0.00, 0.00, 1248.00, 'INR', '{\"addressLine\":\"2/306, Blue Hills Avenue,Annur Road\",\"addressLine1\":\"2/306, Blue Hills Avenue,Annur Road\",\"city\":\"Mettupalayam\",\"email\":\"harish05082004@gmail.com\",\"hospitalName\":\"sample\",\"name\":\"Harish\",\"phone\":\"+916382488167\",\"pincode\":\"641104\",\"postalCode\":\"641104\",\"state\":\"Tamil Nadu\"}', '{\"addressLine\":\"2/306, Blue Hills Avenue,Annur Road\",\"addressLine1\":\"2/306, Blue Hills Avenue,Annur Road\",\"city\":\"Mettupalayam\",\"email\":\"harish05082004@gmail.com\",\"hospitalName\":\"sample\",\"name\":\"Harish\",\"phone\":\"+916382488167\",\"pincode\":\"641104\",\"postalCode\":\"641104\",\"state\":\"Tamil Nadu\"}', 'Facility: sample', NULL, NULL, NULL, NULL, 0, NULL, '{\"CONFIRMED\":\"2026-11-16T10:08:39.196Z\",\"PAID\":\"2026-11-16T10:08:39.196Z\",\"PENDING\":\"2026-11-16T10:08:03.346Z\",\"PENDING_PAYMENT\":\"2026-11-16T10:08:03.345Z\"}', '2026-11-16 10:08:03', '2026-11-16 10:08:39', NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(120001, 'TADC2055C8', 120001, NULL, NULL, 'PAID', 'PAID', 'Razorpay Secure Online', 'order_U9woYqGBc7cHm9', 'pay_U9wuLV4zLtCpjQ', 'order_U9woYqGBc7cHm9', '7a9cc7c5a427d5d9c135a4bdc4da0b6aa78e72f954faa542f45339e52d964dfe', 1, 1299.00, 0.00, 0.00, 56.00, 0.00, 0.00, 1355.00, 'INR', '{\"name\":\"Harish\",\"phone\":\"6382488167\",\"email\":\"harish05082004@gmail.com\",\"hospitalName\":\"\",\"addressLine\":\"2/306, Blue Hills Avenue,Annur Road\",\"addressLine1\":\"2/306, Blue Hills Avenue,Annur Road\",\"city\":\"Mettupalayam\",\"state\":\"Tamil Nadu\",\"pincode\":\"641104\",\"postalCode\":\"641104\"}', '{\"name\":\"Harish\",\"phone\":\"6382488167\",\"email\":\"harish05082004@gmail.com\",\"hospitalName\":\"\",\"addressLine\":\"2/306, Blue Hills Avenue,Annur Road\",\"addressLine1\":\"2/306, Blue Hills Avenue,Annur Road\",\"city\":\"Mettupalayam\",\"state\":\"Tamil Nadu\",\"pincode\":\"641104\",\"postalCode\":\"641104\",\"legalEntityName\":\"\",\"gstin\":\"\"}', 'Storefront Direct Order', NULL, NULL, NULL, NULL, 0, NULL, '{\"PENDING_PAYMENT\":\"2026-12-09T12:26:22.375Z\",\"PENDING\":\"2026-12-09T12:26:22.375Z\",\"PAID\":\"2026-12-09T12:32:11.091Z\",\"CONFIRMED\":\"2026-12-09T12:32:11.091Z\"}', '2026-12-09 12:26:22', '2026-12-09 12:32:11', NULL, NULL, NULL, 'Delhivery Air', NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `description` text DEFAULT NULL,
  `shortDescription` varchar(300) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `comparePrice` decimal(10,2) DEFAULT NULL,
  `currency` varchar(5) DEFAULT 'INR',
  `sku` varchar(80) DEFAULT NULL,
  `stock` int(11) DEFAULT 0,
  `categoryId` int(11) NOT NULL,
  `subCategoryId` int(11) DEFAULT NULL,
  `lowStockThreshold` int(11) DEFAULT 10,
  `gstRate` varchar(20) DEFAULT '0%',
  `defaultProductImage` varchar(500) DEFAULT NULL,
  `images` longtext DEFAULT NULL CHECK (json_valid(`images`)),
  `tags` longtext DEFAULT NULL CHECK (json_valid(`tags`)),
  `attributes` longtext DEFAULT NULL CHECK (json_valid(`attributes`)),
  `isFeatured` tinyint(1) DEFAULT 0,
  `isNewArrival` tinyint(1) DEFAULT 0,
  `isBestSeller` tinyint(1) DEFAULT 0,
  `rating` decimal(3,2) DEFAULT 0.00,
  `reviewCount` int(11) DEFAULT 0,
  `isActive` tinyint(1) DEFAULT 1,
  `seoDescription` varchar(300) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `isEmbroideryAvailable` tinyint(1) NOT NULL DEFAULT 1,
  `embroideryMockupImage` varchar(1000) DEFAULT NULL,
  `gsttype` varchar(20) DEFAULT 'inclusive',
  `weight` decimal(8,2) DEFAULT NULL,
  `length` decimal(8,2) DEFAULT NULL,
  `breadth` decimal(8,2) DEFAULT NULL,
  `height` decimal(8,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `slug`, `description`, `shortDescription`, `price`, `comparePrice`, `currency`, `sku`, `stock`, `categoryId`, `subCategoryId`, `lowStockThreshold`, `gstRate`, `defaultProductImage`, `images`, `tags`, `attributes`, `isFeatured`, `isNewArrival`, `isBestSeller`, `rating`, `reviewCount`, `isActive`, `seoDescription`, `createdAt`, `updatedAt`, `isEmbroideryAvailable`, `embroideryMockupImage`, `gsttype`, `weight`, `length`, `breadth`, `height`) VALUES
(6, 'ANR Classic Unisex 5-Pocket Scrub Suit', 'anr-classic-unisex-5-pocket-scrub-suit', 'Autoclavable medical-grade poly-cotton weave engineered for 14+ hour hospital shifts. Features 5 deep reinforced utility pockets for stethoscope, scissors & mobile, with ergonomic side-slit hem for unrestricted OT and ward mobility.', 'Autoclavable medical-grade poly-cotton weave engineered for 14+ hour shifts with 5 deep utility pockets.', 1299.00, 1699.00, 'INR', 'ANR-SCRUB-UNI-01', 24, 14, 1, 10, '0%', '/uploads/products/5f02e8ef-20d9-4e2a-86ad-78d3f90c0dc2.webp', '[\"/uploads/products/5f02e8ef-20d9-4e2a-86ad-78d3f90c0dc2.webp\",\"/uploads/products/anr-p63-classic-scrub-spec.jpg\"]', '[\"5 Deep Utility Pockets\",\"Breathable & Sweat Absorbent\",\"Side Slit Movement\",\"Autoclavable 60+ Cycles\"]', '{\"filters\":{\"gender\":\"Men\"},\"Color\":\"Royal Blue\",\"Size\":\"S\"}', 0, 0, 1, 4.90, 380, 1, NULL, '2026-11-14 12:21:15', '2026-12-09 12:32:11', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(7, 'ANR Women\'s Tailored Contoured Scrub Suit', 'anr-womens-tailored-contoured-scrub-suit', 'Contoured princess-cut medical scrub tailored specifically for women healthcare professionals. Fitted comfort with hidden zippered security pocket and silky soft hypoallergenic hand-feel.', 'Contoured princess-cut medical scrub tailored specifically for female physicians, surgeons, and nurses.', 1399.00, 1849.00, 'INR', 'ANR-SCRUB-WMN-02', 725, 15, 2, 10, '0%', '/uploads/products/73fb1f2d-1502-4b3a-9b38-0a4dad73823e.png', '[\"/uploads/products/73fb1f2d-1502-4b3a-9b38-0a4dad73823e.png\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '[\"Contoured Princess Seams\",\"Hidden Zipper Security Pocket\",\"Soft On Skin\",\"Fade & Shrink Resistant\"]', '{\"Color\":\"Ceil Blue, Navy Blue, Burgundy / Wine, Teal Green, Royal Blue\",\"Size\":\"S, M, L, XL, 2XL\"}', 0, 0, 1, 4.90, 420, 1, NULL, '2026-11-14 12:21:15', '2026-11-19 10:05:31', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(8, 'ANR Men\'s Multi-Pocket Cargo Scrub Set', 'anr-mens-multi-pocket-cargo-scrub-set', 'Heavy-duty tactical medical cargo scrub set with 7 reinforced utility pockets, elasticated drawstring waistband, and high-mobility gusseting for emergency & surgical teams.', 'Heavy-duty tactical medical cargo scrub set with 7 reinforced cargo pockets for emergency & surgical teams.', 1449.00, 1899.00, 'INR', 'ANR-SCRUB-MEN-03', 500, 14, 3, 10, '0%', '/uploads/products/13135b42-9ccc-48db-8416-615cc11bce06.png', '[\"/uploads/products/13135b42-9ccc-48db-8416-615cc11bce06.png\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '[\"7 Reinforced Pockets\",\"Elasticated Drawstring Waist\",\"Autoclavable Weave\",\"High-Mobility Gusset\"]', '{\"Color\":\"Navy Blue, OT Hunter Green, Royal Blue, Slate Grey\",\"Size\":\"2XL, L, M, S, XL\"}', 0, 0, 1, 4.80, 388, 1, NULL, '2026-11-14 12:21:16', '2026-11-18 15:58:34', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(9, 'ANR Operation Theatre (OT) Surgical Scrub Set', 'anr-operation-theatre-ot-surgical-scrub-set', 'Sterile Operation Theatre scrub suit certified for surgical suites. Anti-glare OT Green/Blue dye, fluid splash repellent finish, and autoclaving endurance exceeding 60+ hospital laundry cycles.', 'Sterile Operation Theatre scrub suit certified for surgical suites with anti-glare OT Green/Blue dye.', 1199.00, 1599.00, 'INR', 'ANR-SCRUB-OT-04', 450, 15, 2, 10, '0%', '/uploads/products/yhgzu7dxamaoctkysa74.png', '[\"/uploads/products/yhgzu7dxamaoctkysa74.png\",\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '[\"Fade & Shrink Proof\",\"Anti-Glare OT Dye\",\"Autoclavable 60+ Cycles\",\"Fluid Splash Protection\"]', '{\"Color\":\"OT Hunter Green, Ceil Blue, Navy Blue\",\"Size\":\"S, M, L, XL, 2XL\"}', 0, 0, 1, 4.90, 490, 1, NULL, '2026-11-14 12:21:16', '2026-11-19 10:10:02', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(10, 'ANR Doctor\'s Full-Length Consultation Lab Coat', 'anr-doctors-full-length-consultation-lab-coat', 'Senior consultant full-length consultation lab coat with structured notch lapels, padded tablet pocket, stethoscope loop, and pre-shrunk cotton-rich twill that stays crisp all day.', 'Senior consultant full-length consultation lab coat with structured notch lapels, tablet pocket, and pristine white twill.', 1399.00, 1799.00, 'INR', 'ANR-APRON-DOC-01', 125, 20, 8, 10, '0%', '/uploads/products/11a2e9ef-6329-4fa5-accd-617e1f486761.png', '[\"/uploads/products/11a2e9ef-6329-4fa5-accd-617e1f486761.png\",\"/uploads/products/anr-p67-lab-coat-spec.jpg\"]', '[\"Notch Lapel Collar\",\"Tablet & Stethoscope Pockets\",\"Pre-Shrunk Cotton-Poly\",\"Side Access Slits\"]', '{\"Color\":\"Clinical White\",\"Size\":\"S, M, L, XL, 2XL\"}', 0, 0, 1, 5.00, 620, 1, NULL, '2026-11-14 12:21:16', '2026-11-19 10:18:13', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(11, 'ANR Medical Consultation Half-Sleeve Apron', 'anr-medical-consultation-half-sleeve-apron', 'Ergonomic half-sleeve clinical examination coat with rear movement vent, dual chest pen slot, and nanotechnology stain-release barrier against medical fluids.', 'Ergonomic half-sleeve clinical examination coat with rear movement vent and dual chest pen slots.', 899.00, 1199.00, 'INR', 'ANR-APRON-HLF-02', 150, 20, 6, 10, '0%', '/uploads/products/8a56116a-2f3d-4b19-ab76-bb10987fae24.png', '[\"/uploads/products/8a56116a-2f3d-4b19-ab76-bb10987fae24.png\",\"/uploads/products/anr-p68-half-sleeve-apron-spec.png\"]', '[\"Ergonomic Back Vent\",\"Chest Pen Slot\",\"Stain Release Nanotech\",\"Bleach-Safe Weave\"]', '{\"Color\":\"Clinical White\",\"Size\":\"S, M, L, XL, 2XL\"}', 0, 0, 1, 4.80, 345, 1, NULL, '2026-11-14 12:21:16', '2026-11-19 10:17:11', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(12, 'ANR Women\'s Fitted Slim-Cut Doctor Apron', 'anr-womens-fitted-slim-cut-doctor-apron', 'Tailored slim-cut doctor apron with structured styling, non-yellowing bright white clinical weave resistant to repeated laundering, and deep utility pockets.', 'Tailored slim-cut doctor apron with waist-defining contouring and silky non-crease clinical fabric.', 1449.00, 1899.00, 'INR', 'ANR-APRON-WMN-03', 150, 20, 6, 10, '0%', '/uploads/products/1caab93e-3ed1-49c1-a351-306f67b588c8.png', '[\"/uploads/products/1caab93e-3ed1-49c1-a351-306f67b588c8.png\",\"/uploads/products/0e08aa16-7ba1-408e-a4d6-1491da1ef21f.png\"]', '[\"Smooth Non-Yellowing Fabric\",\"Concealed Placket Closure\",\"Deep Pen & Tablet Pockets\",\"Tailored Silhouette\"]', '{\"Color\":\"Clinical White\",\"Size\":\"S, M, L, XL, 2XL\"}', 0, 0, 1, 4.90, 290, 1, NULL, '2026-11-14 12:21:16', '2026-11-19 10:16:35', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(13, 'ANR Men\'s Executive Heavy-Duty Lab Apron', 'anr-mens-executive-heavy-duty-lab-apron', 'Heavy-duty executive lab coat designed for diagnostic labs and pathology. Features acid/chemical splash resistance, shatterproof buttons, and side pants-pocket pass-through slits.', 'Heavy-duty executive lab coat designed for diagnostic labs and pathology with acid/chemical splash resistance.', 1299.00, 1699.00, 'INR', 'ANR-APRON-EXC-04', 125, 20, 5, 10, '0%', '/uploads/products/77e26a5d-c13d-4416-a342-85e760820aa7.png', '[\"/uploads/products/77e26a5d-c13d-4416-a342-85e760820aa7.png\",\"/uploads/products/anr-p67-lab-coat-spec.jpg\"]', '[\"Chemical Splash Resistant\",\"Unbreakable Buttons\",\"Side Access Slits\",\"Reinforced Pocket Corners\"]', '{\"Color\":\"Clinical White\",\"Size\":\"S, M, L, XL, 2XL\"}', 0, 0, 1, 4.90, 310, 1, NULL, '2026-11-14 12:21:17', '2026-11-19 10:15:49', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(15, 'ANR Women\'s Cooling Moisture-Wicking Base Layer', 'anr-womens-cooling-moisture-wicking-base-layer', 'Ultra-soft 4-way stretch poly-spandex underscrub with active evaporative cooling and silky inner finish designed to prevent skin irritation under protective PPE and surgical scrubs.', 'Ultra-soft 4-way stretch poly-spandex underscrub with active evaporative cooling and silky inner finish.', 749.00, 1049.00, 'INR', 'ANR-USCRUB-WMN-02', 450, 16, 10, 10, '0%', '/uploads/products/8393e1fa-a4e9-4ea3-92aa-1414b32a8f36.jpg', '[\"/uploads/products/8393e1fa-a4e9-4ea3-92aa-1414b32a8f36.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '[\"Temperature Regulating\",\"4-Way Spandex Stretch\",\"Soft Next to Skin\",\"Active Cooling Mesh\"]', '{\"Color\":\"Royal Blue, Midnight Charcoal, Clinical White\",\"Size\":\"S, M, L, XL, 2XL\"}', 0, 0, 1, 4.80, 210, 0, NULL, '2026-11-14 12:21:17', '2026-11-18 12:35:47', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(24, 'ANR Hospital Inpatient Tie-Back Patient Gown', 'anr-hospital-inpatient-tie-back-patient-gown', 'Hygienic tie-back hospital inpatient gown with generous overlap modesty back, tear-resistant twill bindings, and 100% breathable skin-friendly cotton.', 'Hygienic tie-back hospital inpatient gown with generous overlap modesty back, tear-resistant twill bindings, and 100% breathable cotton.', 499.00, 699.00, 'INR', 'ANR-PT-GOWN-01', 450, 18, 12, 10, '0%', '/uploads/products/37f696ac-926e-4022-921c-282d46ef57b1.png', '[\"/uploads/products/37f696ac-926e-4022-921c-282d46ef57b1.png\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '[\"Full Overlap Modesty Back\",\"Heavy-Duty Cotton Twill Ties\",\"Soft Hypoallergenic Fabric\",\"Autoclavable 60+ Washes\"]', '{\"Color\":\"Ceil Blue, Pastel Grey, Teal Green\",\"Size\":\"2XL, L, M, S, XL\"}', 0, 0, 1, 4.90, 440, 1, NULL, '2026-11-16 06:27:18', '2026-11-18 15:58:34', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(25, 'ANR Operation Theatre Surgical Patient Gown', 'anr-operation-theatre-surgical-patient-gown', 'Pre-sterilization ready OT surgical patient gown with fluid-barrier chest and abdomen panel, raglan sleeve styling for fast IV access, and 60+ autoclave wash endurance.', 'Pre-sterilization ready OT surgical patient gown with fluid-barrier chest and abdomen panel.', 549.00, 749.00, 'INR', 'ANR-PT-OT-03', 300, 18, 15, 10, '0%', '/uploads/products/d45c6320-95ce-4475-a478-7badcfc8f649.png', '[\"/uploads/products/d45c6320-95ce-4475-a478-7badcfc8f649.png\",\"/uploads/products/anr-p76-ot-patient-gown-spec.png\"]', '[\"Fluid Repellent Finish\",\"Raglan Sleeves For IV Access\",\"Autoclavable 60+ Cycles\",\"Colorfast OT Green\"]', '{\"Color\":\"OT Hunter Green, Royal Blue\",\"Size\":\"2XL, L, M, S, XL\"}', 0, 0, 1, 4.80, 320, 1, NULL, '2026-11-16 06:27:19', '2026-11-18 15:58:34', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(27, 'ANR Two-Piece Patient Pant & Shirt Set (Hospital Ward)', 'anr-two-piece-patient-pant-shirt-set-hospital-ward', 'Two-piece dignified ward patient uniform featuring easy-snap front shirt and elasticated drawstring trousers. Breathable, durable, and comfortable for extended hospital stays.', 'Two-piece dignified ward patient uniform featuring easy-snap front shirt and elasticated drawstring trousers.', 799.00, 1099.00, 'INR', 'ANR-PT-SET-02', 450, 19, 13, 10, '0%', '/uploads/products/leradvov5spyo7lncynt.png', '[\"/uploads/products/leradvov5spyo7lncynt.png\",\"/uploads/products/hg5ukdegfzxcbctmpbwt.png\"]', '[\"Front Button / Snap Closure Shirt\",\"Elastic Drawstring Pant\",\"Breathable Long-Wear Cotton\",\"Generous Inpatient Fit\"]', '{\"Color\":\"Ceil Blue, Royal Blue, Slate Grey\",\"Size\":\"S, M, L, XL, 2XL\"}', 0, 0, 1, 4.90, 380, 1, NULL, '2026-11-16 06:27:19', '2026-11-20 07:48:56', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(29, 'ANR Maternity & Nursing Patient Gown', 'anr-maternity-pediatric-patient-gown', 'Maternity and pediatric patient gown featuring front shoulder snap closures for nursing access, tagless comfort, and non-toxic skin-safe hospital dyes.', 'Maternity and pediatric patient gown featuring front shoulder snap closures for nursing access.', 529.00, 729.00, 'INR', 'ANR-PT-MAT-04', 300, 18, 14, 10, '0%', '/uploads/products/4bf83ec8-2b09-457c-b6fd-3cbaaaaebd8e.png', '[\"/uploads/products/4bf83ec8-2b09-457c-b6fd-3cbaaaaebd8e.png\",\"/uploads/products/anr-p77-maternity-gown-spec.png\"]', '[\"Front Shoulder Snaps for Nursing\",\"100% Breathable Combed Cotton\",\"Non-Toxic Skin-Safe Dyes\",\"Fetal Monitor Access\"]', '{\"Color\":\"Ceil Blue, Maternity Pink\",\"Size\":\"2XL, L, M, S, XL\",\"pockets\":\"3 Pocket\"}', 0, 0, 1, 4.90, 380, 1, NULL, '2026-11-16 06:35:21', '2026-11-18 15:58:34', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(30, 'ANR Men\'s Athletic Fit Crew Underscrub Tee', 'anr-mens-athletic-fit-crew-underscrub-tee', 'Athletic crewneck compression-fit underscrub with odor-resistant silver-ion yarn and quick-dry breathability designed for intensive surgical duties and long shifts.', 'Athletic crewneck compression-fit underscrub with odor-resistant silver-ion yarn and quick-dry breathability.', 649.00, 899.00, 'INR', 'ANR-USCRUB-MEN-03', 1500, 16, 11, 10, '0%', '/uploads/products/g27mnsxe1jbdzoqpxxmj.png', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\",\"/uploads/products/kq2ntvlovj8c9kltixgp.png\"]', NULL, '{\"Color\":\"Slate Grey, Navy Blue, Midnight Charcoal\",\"Size\":\"S, M, L, XL, 2XL\"}', 0, 0, 1, 4.90, 185, 1, NULL, '2026-11-18 15:58:34', '2026-11-20 07:28:45', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(31, 'ANR Unisex Performance Long Sleeve Underscrub', 'anr-unisex-performance-long-sleeve-underscrub', 'Micro-knit long-sleeve performance base layer underscrub engineered for cold hospital wards and operation theatres. Thumbhole cuffs prevent sleeve ride-up during sterile glove donning.', 'Micro-knit long-sleeve performance base layer underscrub engineered for cold hospital wards and OTs with thumbhole cuffs.', 699.00, 949.00, 'INR', 'ANR-USCRUB-UNI-01', 2000, 16, 11, 10, '0%', '/uploads/products/fbtggahvn9c5vqw5fzgt.png', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\",\"/uploads/products/ghoqzj5psmbvbpwqi3wm.png\"]', NULL, '{\"Color\":\"Navy Blue, Midnight Charcoal, Clinical White, Slate Grey\",\"Size\":\"S, M, L, XL, 2XL\"}', 0, 0, 1, 4.90, 310, 1, NULL, '2026-11-18 15:58:34', '2026-11-20 07:31:29', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(32, 'ANR Women\'s Seamless Thermal Performance Tee', 'anr-womens-seamless-thermal-performance-tee', 'Seamless moisture-wicking thermal underscrub tee tailored for female clinicians working in climate-controlled wards and ICUs. Ultra-soft modal-cotton blend with anti-chafing flatlock stitch.', 'Seamless moisture-wicking thermal underscrub tee tailored for female clinicians working in climate-controlled wards.', 729.00, 999.00, 'INR', 'ANR-USCRUB-WMN-04', 300, 16, 10, 10, '0%', '/uploads/products/anr-womens-underscrub.jpg', '[\"/uploads/products/anr-womens-underscrub.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', NULL, NULL, 1, 0, 1, 4.80, 160, 1, NULL, '2026-11-18 15:58:34', '2026-11-18 15:58:34', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(33, 'ANR Deluxe Overlap Dignity Patient Gown', 'anr-deluxe-overlap-dignity-patient-gown', 'Premium heavyweight cotton modesty patient gown engineered for maximum dignity. Features dual-side tie closures, telemetry monitoring wire pass-through pocket, and reinforced neck bias tape.', 'Premium heavyweight cotton modesty patient gown with dual-side tie closures and telemetry pocket.', 579.00, 799.00, 'INR', 'ANR-PT-GOWN-05', 600, 18, NULL, 10, '0%', '/uploads/products/sv1ewcx769qsrgktlwf4.png', '[\"/uploads/products/sv1ewcx769qsrgktlwf4.png\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', NULL, '{\"Color\":\"Ceil Blue, Royal Blue\",\"Size\":\"Regular, Large, XL\"}', 0, 0, 1, 4.90, 230, 1, NULL, '2026-11-18 15:58:34', '2026-11-19 10:34:18', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(35, 'ANR men\'s Recovery dress set', 'anr-womens-comfort-recovery-ward-uniform-set', 'Comfortable two-piece recovery ward uniform set tailored for female inpatients. Features a lightweight breathable tunic top with reinforced side pockets and soft cotton-rich pants.', 'Comfortable two-piece recovery ward uniform set tailored for female inpatients with elastic drawstring waistband.', 829.00, 1129.00, 'INR', 'ANR-PT-SET-07', 1500, 19, 13, 10, '0%', '/uploads/products/zxn6mu0kpsjri3xrrztw.png', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', NULL, '{\"Color\":\"Ceil Blue, Royal Blue, Burgundy / Wine\",\"Size\":\"S, M, L, XL, 2XL\"}', 0, 0, 1, 4.90, 210, 1, NULL, '2026-11-18 15:58:34', '2026-11-18 10:41:10', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(120001, 'Scrub Caps (Unisex)', 'scrub-caps-unisex', 'Our Medical Scrub Caps are designed for healthcare professionals who value comfort, hygiene, and practicality. Made with comfortable, breathable fabric, these caps provide reliable hair coverage while ensuring ease of movement throughout demanding work shifts.', 'Comfortable, lightweight, and breathable medical scrub caps designed to provide a secure fit and keep hair neatly covered throughout long working hours.', 350.00, 450.00, 'INR', 'SKU-P120001', 350, 21, NULL, 10, '0%', '/uploads/products/kkpxgjskkyqsyjainwwt.png', '[\"/uploads/products/kkpxgjskkyqsyjainwwt.png\",\"/uploads/products/ttkdx6vrccm49xgqfw80.png\"]', '[]', '{\"Size\":\"FREE SIZE\"}', 0, 1, 1, 0.00, 0, 1, NULL, '2026-11-19 10:33:17', '2026-11-19 10:33:18', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(150001, 'ANR Two-Piece Patient Pant & Shirt Set', 'anr-two-piece-patient-pant-shirt-set', '<h3 class=\"text-xl sm:text-2xl font-black text-slate-900 tracking-tight\" style=\"--tw-border-spacing-x: 0; --tw-border-spacing-y: 0; --tw-translate-x: 0; --tw-translate-y: 0; --tw-rotate: 0; --tw-skew-x: 0; --tw-skew-y: 0; --tw-scale-x: 1; --tw-scale-y: 1; --tw-pan-x: ; --tw-pan-y: ; --tw-pinch-zoom: ; --tw-scroll-snap-strictness: proximity; --tw-gradient-from-position: ; --tw-gradient-via-position: ; --tw-gradient-to-position: ; --tw-ordinal: ; --tw-slashed-zero: ; --tw-numeric-figure: ; --tw-numeric-spacing: ; --tw-numeric-fraction: ; --tw-ring-inset: ; --tw-ring-offset-width: 0px; --tw-ring-offset-color: #fff; --tw-ring-color: #3b82f680; --tw-ring-offset-shadow: 0 0 #0000; --tw-ring-shadow: 0 0 #0000; --tw-shadow: 0 0 #0000; --tw-shadow-colored: 0 0 #0000; --tw-blur: ; --tw-brightness: ; --tw-contrast: ; --tw-grayscale: ; --tw-hue-rotate: ; --tw-invert: ; --tw-saturate: ; --tw-sepia: ; --tw-drop-shadow: ; --tw-backdrop-blur: ; --tw-backdrop-brightness: ; --tw-backdrop-contrast: ; --tw-backdrop-grayscale: ; --tw-backdrop-hue-rotate: ; --tw-backdrop-invert: ; --tw-backdrop-opacity: ; --tw-backdrop-saturate: ; --tw-backdrop-sepia: ; --tw-contain-size: ; --tw-contain-layout: ; --tw-contain-paint: ; --tw-contain-style: ; border-image: none; font-size: 1.5rem; margin: 0px; line-height: 2rem; --tw-text-opacity: 1; color: rgb(15, 23, 42); font-family: Inter, &quot;Plus Jakarta Sans&quot;, system-ui, -apple-system, sans-serif;\">ANR Two-Piece Patient Pant &amp; Shirt Set (Hospital Ward)</h3><div class=\"text-slate-700 text-sm sm:text-base leading-relaxed space-y-3 whitespace-pre-line\" style=\"--tw-border-spacing-x: 0; --tw-border-spacing-y: 0; --tw-translate-x: 0; --tw-translate-y: 0; --tw-rotate: 0; --tw-skew-x: 0; --tw-skew-y: 0; --tw-scale-x: 1; --tw-scale-y: 1; --tw-pan-x: ; --tw-pan-y: ; --tw-pinch-zoom: ; --tw-scroll-snap-strictness: proximity; --tw-gradient-from-position: ; --tw-gradient-via-position: ; --tw-gradient-to-position: ; --tw-ordinal: ; --tw-slashed-zero: ; --tw-numeric-figure: ; --tw-numeric-spacing: ; --tw-numeric-fraction: ; --tw-ring-inset: ; --tw-ring-offset-width: 0px; --tw-ring-offset-color: #fff; --tw-ring-color: #3b82f680; --tw-ring-offset-shadow: 0 0 #0000; --tw-ring-shadow: 0 0 #0000; --tw-shadow: 0 0 #0000; --tw-shadow-colored: 0 0 #0000; --tw-blur: ; --tw-brightness: ; --tw-contrast: ; --tw-grayscale: ; --tw-hue-rotate: ; --tw-invert: ; --tw-saturate: ; --tw-sepia: ; --tw-drop-shadow: ; --tw-backdrop-blur: ; --tw-backdrop-brightness: ; --tw-backdrop-contrast: ; --tw-backdrop-grayscale: ; --tw-backdrop-hue-rotate: ; --tw-backdrop-invert: ; --tw-backdrop-opacity: ; --tw-backdrop-saturate: ; --tw-backdrop-sepia: ; --tw-contain-size: ; --tw-contain-layout: ; --tw-contain-paint: ; --tw-contain-style: ; border-image: none; white-space: pre-line; font-size: medium; --tw-text-opacity: 1; color: rgb(51, 65, 85); --tw-space-y-reverse: 0; margin-top: 16px; margin-bottom: 0px; font-family: Inter, &quot;Plus Jakarta Sans&quot;, system-ui, -apple-system, sans-serif;\">Two-piece dignified ward patient uniform featuring easy-snap front shirt and elasticated drawstring trousers. Breathable, durable, and comfortable for extended hospital stays.</div><p class=\"text-xs sm:text-sm text-slate-500 italic pt-1\" style=\"--tw-border-spacing-x: 0; --tw-border-spacing-y: 0; --tw-translate-x: 0; --tw-translate-y: 0; --tw-rotate: 0; --tw-skew-x: 0; --tw-skew-y: 0; --tw-scale-x: 1; --tw-scale-y: 1; --tw-pan-x: ; --tw-pan-y: ; --tw-pinch-zoom: ; --tw-scroll-snap-strictness: proximity; --tw-gradient-from-position: ; --tw-gradient-via-position: ; --tw-gradient-to-position: ; --tw-ordinal: ; --tw-slashed-zero: ; --tw-numeric-figure: ; --tw-numeric-spacing: ; --tw-numeric-fraction: ; --tw-ring-inset: ; --tw-ring-offset-width: 0px; --tw-ring-offset-color: #fff; --tw-ring-color: #3b82f680; --tw-ring-offset-shadow: 0 0 #0000; --tw-ring-shadow: 0 0 #0000; --tw-shadow: 0 0 #0000; --tw-shadow-colored: 0 0 #0000; --tw-blur: ; --tw-brightness: ; --tw-contrast: ; --tw-grayscale: ; --tw-hue-rotate: ; --tw-invert: ; --tw-saturate: ; --tw-sepia: ; --tw-drop-shadow: ; --tw-backdrop-blur: ; --tw-backdrop-brightness: ; --tw-backdrop-contrast: ; --tw-backdrop-grayscale: ; --tw-backdrop-hue-rotate: ; --tw-backdrop-invert: ; --tw-backdrop-opacity: ; --tw-backdrop-saturate: ; --tw-backdrop-sepia: ; --tw-contain-size: ; --tw-contain-layout: ; --tw-contain-paint: ; --tw-contain-style: ; border-image: none; margin: 16px 0px 0px; --tw-text-opacity: 1; color: rgb(100, 116, 139); --tw-space-y-reverse: 0; font-family: Inter, &quot;Plus Jakarta Sans&quot;, system-ui, -apple-system, sans-serif;\">Two-piece dignified ward patient uniform featuring easy-snap front shirt and elasticated drawstring trousers.</p>', 'Two-piece dignified ward patient uniform featuring easy-snap front shirt and elasticated drawstring trousers. Breathable, durable, and comfortable for extended hospital stays.', 350.00, 450.00, 'INR', 'SKU-P150001', 5, 19, 13, 10, '0%', '/uploads/products/nrudbzhelkjpicvy1dgh.png', '[\"/uploads/products/nrudbzhelkjpicvy1dgh.png\",\"/uploads/products/krixecbmdozqle9ynfvj.png\"]', '[]', '{\"Size\":\"XS\"}', 0, 1, 1, 0.00, 0, 1, NULL, '2026-11-20 07:39:19', '2026-11-20 07:45:40', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL),
(150002, 'ANR Two-Piece Patient Pant & Shirt Set', 'anr-two-piece-patient-pant-shirt-set-1', '<h3 class=\"text-xl sm:text-2xl font-black text-slate-900 tracking-tight\" style=\"--tw-border-spacing-x: 0; --tw-border-spacing-y: 0; --tw-translate-x: 0; --tw-translate-y: 0; --tw-rotate: 0; --tw-skew-x: 0; --tw-skew-y: 0; --tw-scale-x: 1; --tw-scale-y: 1; --tw-pan-x: ; --tw-pan-y: ; --tw-pinch-zoom: ; --tw-scroll-snap-strictness: proximity; --tw-gradient-from-position: ; --tw-gradient-via-position: ; --tw-gradient-to-position: ; --tw-ordinal: ; --tw-slashed-zero: ; --tw-numeric-figure: ; --tw-numeric-spacing: ; --tw-numeric-fraction: ; --tw-ring-inset: ; --tw-ring-offset-width: 0px; --tw-ring-offset-color: #fff; --tw-ring-color: #3b82f680; --tw-ring-offset-shadow: 0 0 #0000; --tw-ring-shadow: 0 0 #0000; --tw-shadow: 0 0 #0000; --tw-shadow-colored: 0 0 #0000; --tw-blur: ; --tw-brightness: ; --tw-contrast: ; --tw-grayscale: ; --tw-hue-rotate: ; --tw-invert: ; --tw-saturate: ; --tw-sepia: ; --tw-drop-shadow: ; --tw-backdrop-blur: ; --tw-backdrop-brightness: ; --tw-backdrop-contrast: ; --tw-backdrop-grayscale: ; --tw-backdrop-hue-rotate: ; --tw-backdrop-invert: ; --tw-backdrop-opacity: ; --tw-backdrop-saturate: ; --tw-backdrop-sepia: ; --tw-contain-size: ; --tw-contain-layout: ; --tw-contain-paint: ; --tw-contain-style: ; border-image: none; font-size: 1.5rem; margin: 0px; line-height: 2rem; --tw-text-opacity: 1; color: rgb(15, 23, 42); font-family: Inter, &quot;Plus Jakarta Sans&quot;, system-ui, -apple-system, sans-serif;\">ANR Two-Piece Patient Pant &amp; Shirt Set (Hospital Ward)</h3><div class=\"text-slate-700 text-sm sm:text-base leading-relaxed space-y-3 whitespace-pre-line\" style=\"--tw-border-spacing-x: 0; --tw-border-spacing-y: 0; --tw-translate-x: 0; --tw-translate-y: 0; --tw-rotate: 0; --tw-skew-x: 0; --tw-skew-y: 0; --tw-scale-x: 1; --tw-scale-y: 1; --tw-pan-x: ; --tw-pan-y: ; --tw-pinch-zoom: ; --tw-scroll-snap-strictness: proximity; --tw-gradient-from-position: ; --tw-gradient-via-position: ; --tw-gradient-to-position: ; --tw-ordinal: ; --tw-slashed-zero: ; --tw-numeric-figure: ; --tw-numeric-spacing: ; --tw-numeric-fraction: ; --tw-ring-inset: ; --tw-ring-offset-width: 0px; --tw-ring-offset-color: #fff; --tw-ring-color: #3b82f680; --tw-ring-offset-shadow: 0 0 #0000; --tw-ring-shadow: 0 0 #0000; --tw-shadow: 0 0 #0000; --tw-shadow-colored: 0 0 #0000; --tw-blur: ; --tw-brightness: ; --tw-contrast: ; --tw-grayscale: ; --tw-hue-rotate: ; --tw-invert: ; --tw-saturate: ; --tw-sepia: ; --tw-drop-shadow: ; --tw-backdrop-blur: ; --tw-backdrop-brightness: ; --tw-backdrop-contrast: ; --tw-backdrop-grayscale: ; --tw-backdrop-hue-rotate: ; --tw-backdrop-invert: ; --tw-backdrop-opacity: ; --tw-backdrop-saturate: ; --tw-backdrop-sepia: ; --tw-contain-size: ; --tw-contain-layout: ; --tw-contain-paint: ; --tw-contain-style: ; border-image: none; white-space: pre-line; font-size: medium; --tw-text-opacity: 1; color: rgb(51, 65, 85); --tw-space-y-reverse: 0; margin-top: 16px; margin-bottom: 0px; font-family: Inter, &quot;Plus Jakarta Sans&quot;, system-ui, -apple-system, sans-serif;\">Two-piece dignified ward patient uniform featuring easy-snap front shirt and elasticated drawstring trousers. Breathable, durable, and comfortable for extended hospital stays.</div><p class=\"text-xs sm:text-sm text-slate-500 italic pt-1\" style=\"--tw-border-spacing-x: 0; --tw-border-spacing-y: 0; --tw-translate-x: 0; --tw-translate-y: 0; --tw-rotate: 0; --tw-skew-x: 0; --tw-skew-y: 0; --tw-scale-x: 1; --tw-scale-y: 1; --tw-pan-x: ; --tw-pan-y: ; --tw-pinch-zoom: ; --tw-scroll-snap-strictness: proximity; --tw-gradient-from-position: ; --tw-gradient-via-position: ; --tw-gradient-to-position: ; --tw-ordinal: ; --tw-slashed-zero: ; --tw-numeric-figure: ; --tw-numeric-spacing: ; --tw-numeric-fraction: ; --tw-ring-inset: ; --tw-ring-offset-width: 0px; --tw-ring-offset-color: #fff; --tw-ring-color: #3b82f680; --tw-ring-offset-shadow: 0 0 #0000; --tw-ring-shadow: 0 0 #0000; --tw-shadow: 0 0 #0000; --tw-shadow-colored: 0 0 #0000; --tw-blur: ; --tw-brightness: ; --tw-contrast: ; --tw-grayscale: ; --tw-hue-rotate: ; --tw-invert: ; --tw-saturate: ; --tw-sepia: ; --tw-drop-shadow: ; --tw-backdrop-blur: ; --tw-backdrop-brightness: ; --tw-backdrop-contrast: ; --tw-backdrop-grayscale: ; --tw-backdrop-hue-rotate: ; --tw-backdrop-invert: ; --tw-backdrop-opacity: ; --tw-backdrop-saturate: ; --tw-backdrop-sepia: ; --tw-contain-size: ; --tw-contain-layout: ; --tw-contain-paint: ; --tw-contain-style: ; border-image: none; margin: 16px 0px 0px; --tw-text-opacity: 1; color: rgb(100, 116, 139); --tw-space-y-reverse: 0; font-family: Inter, &quot;Plus Jakarta Sans&quot;, system-ui, -apple-system, sans-serif;\">Two-piece dignified ward patient uniform featuring easy-snap front shirt and elasticated drawstring trousers.</p>', 'Two-piece dignified ward patient uniform featuring easy-snap front shirt and elasticated drawstring trousers. Breathable, durable, and comfortable for extended hospital stays.', 350.00, 450.00, 'INR', 'SKU-P150002', 5, 19, 13, 10, '0%', '/uploads/products/wefds4sheadgrmwedjlh.png', '[\"/uploads/products/wefds4sheadgrmwedjlh.png\",\"/uploads/products/cbzxiycsqcsitxyrqobe.png\"]', '[]', '{\"filters\":{\"gender\":\"Men\"},\"completeLook\":[150001,120001],\"Size\":\"XS\"}', 0, 1, 1, 0.00, 0, 1, NULL, '2026-11-20 07:40:27', '2026-12-07 11:09:35', 1, NULL, 'inclusive', NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `productvariants`
--

CREATE TABLE `productvariants` (
  `id` int(11) NOT NULL,
  `productId` int(11) NOT NULL,
  `sku` varchar(80) NOT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `mrp` decimal(10,2) DEFAULT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `attributes` longtext DEFAULT NULL CHECK (json_valid(`attributes`)),
  `colorHex` varchar(7) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `lowStockThreshold` int(11) DEFAULT 10,
  `gstRate` varchar(20) DEFAULT '0%',
  `images` longtext DEFAULT NULL CHECK (json_valid(`images`)),
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `customEmbroidery` longtext DEFAULT NULL CHECK (json_valid(`customEmbroidery`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `productvariants`
--

INSERT INTO `productvariants` (`id`, `productId`, `sku`, `price`, `mrp`, `stock`, `attributes`, `colorHex`, `image`, `lowStockThreshold`, `gstRate`, `images`, `createdAt`, `updatedAt`, `customEmbroidery`) VALUES
(1, 6, 'ANR-SCRUB-UNI-01-ROY-S', 1299.00, 1699.00, 24, '{\"Color\":\"Royal Blue\",\"Size\":\"S\"}', '#1E40AF', '/uploads/products/anr-p63-classic-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p63-classic-scrub-spec.jpg\"]', '2026-11-14 12:21:15', '2026-12-09 12:32:11', '{\"enabled\":false,\"top\":{\"enabled\":false,\"image\":null},\"bottom\":{\"enabled\":false,\"image\":null}}'),
(21, 7, 'ANR-SCRUB-WMN-02-CEI-S', 1399.00, 1849.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"S\"}', '#60A5FA', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-19 10:05:31', NULL),
(22, 7, 'ANR-SCRUB-WMN-02-CEI-M', 1399.00, 1849.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"M\"}', '#60A5FA', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(23, 7, 'ANR-SCRUB-WMN-02-CEI-L', 1399.00, 1849.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"L\"}', '#60A5FA', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(24, 7, 'ANR-SCRUB-WMN-02-CEI-XL', 1399.00, 1849.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"XL\"}', '#60A5FA', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(25, 7, 'ANR-SCRUB-WMN-02-CEI-2XL', 1399.00, 1849.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"2XL\"}', '#60A5FA', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(26, 7, 'ANR-SCRUB-WMN-02-NAV-S', 1399.00, 1849.00, 25, '{\"Color\":\"Navy Blue\",\"Size\":\"S\"}', '#1A175A', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(27, 7, 'ANR-SCRUB-WMN-02-NAV-M', 1399.00, 1849.00, 25, '{\"Color\":\"Navy Blue\",\"Size\":\"M\"}', '#1A175A', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(28, 7, 'ANR-SCRUB-WMN-02-NAV-L', 1399.00, 1849.00, 25, '{\"Color\":\"Navy Blue\",\"Size\":\"L\"}', '#1A175A', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(29, 7, 'ANR-SCRUB-WMN-02-NAV-XL', 1399.00, 1849.00, 25, '{\"Color\":\"Navy Blue\",\"Size\":\"XL\"}', '#1A175A', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(30, 7, 'ANR-SCRUB-WMN-02-NAV-2XL', 1399.00, 1849.00, 25, '{\"Color\":\"Navy Blue\",\"Size\":\"2XL\"}', '#1A175A', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(31, 7, 'ANR-SCRUB-WMN-02-BUR-S', 1399.00, 1849.00, 30, '{\"Color\":\"Burgundy / Wine\",\"Size\":\"S\"}', '#831843', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(32, 7, 'ANR-SCRUB-WMN-02-BUR-M', 1399.00, 1849.00, 30, '{\"Color\":\"Burgundy / Wine\",\"Size\":\"M\"}', '#831843', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(33, 7, 'ANR-SCRUB-WMN-02-BUR-L', 1399.00, 1849.00, 30, '{\"Color\":\"Burgundy / Wine\",\"Size\":\"L\"}', '#831843', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(34, 7, 'ANR-SCRUB-WMN-02-BUR-XL', 1399.00, 1849.00, 30, '{\"Color\":\"Burgundy / Wine\",\"Size\":\"XL\"}', '#831843', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(35, 7, 'ANR-SCRUB-WMN-02-BUR-2XL', 1399.00, 1849.00, 30, '{\"Color\":\"Burgundy / Wine\",\"Size\":\"2XL\"}', '#831843', 'http://localhost:5000/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/73fb1f2d-1502-4b3a-9b38-0a4dad73823e.png\"]', '2026-11-14 12:21:16', '2026-11-18 10:00:07', NULL),
(36, 7, 'ANR-SCRUB-WMN-02-TEA-S', 1399.00, 1849.00, 30, '{\"Color\":\"Teal Green\",\"Size\":\"S\"}', '#0D9488', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(37, 7, 'ANR-SCRUB-WMN-02-TEA-M', 1399.00, 1849.00, 30, '{\"Color\":\"Teal Green\",\"Size\":\"M\"}', '#0D9488', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(38, 7, 'ANR-SCRUB-WMN-02-TEA-L', 1399.00, 1849.00, 30, '{\"Color\":\"Teal Green\",\"Size\":\"L\"}', '#0D9488', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(39, 7, 'ANR-SCRUB-WMN-02-TEA-XL', 1399.00, 1849.00, 30, '{\"Color\":\"Teal Green\",\"Size\":\"XL\"}', '#0D9488', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(40, 7, 'ANR-SCRUB-WMN-02-TEA-2XL', 1399.00, 1849.00, 30, '{\"Color\":\"Teal Green\",\"Size\":\"2XL\"}', '#0D9488', '/uploads/products/anr-p64-womens-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p64-womens-scrub-main.jpg\",\"/uploads/products/anr-p64-womens-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(41, 8, 'ANR-SCRUB-MEN-03-NAV-S', 1449.00, 1899.00, 25, '{\"Color\":\"Navy Blue\",\"Size\":\"S\"}', '#1A175A', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(42, 8, 'ANR-SCRUB-MEN-03-NAV-M', 1449.00, 1899.00, 25, '{\"Color\":\"Navy Blue\",\"Size\":\"M\"}', '#1A175A', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(43, 8, 'ANR-SCRUB-MEN-03-NAV-L', 1449.00, 1899.00, 25, '{\"Color\":\"Navy Blue\",\"Size\":\"L\"}', '#1A175A', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(44, 8, 'ANR-SCRUB-MEN-03-NAV-XL', 1449.00, 1899.00, 25, '{\"Color\":\"Navy Blue\",\"Size\":\"XL\"}', '#1A175A', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(45, 8, 'ANR-SCRUB-MEN-03-NAV-2XL', 1449.00, 1899.00, 25, '{\"Color\":\"Navy Blue\",\"Size\":\"2XL\"}', '#1A175A', 'http://localhost:5000/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/13135b42-9ccc-48db-8416-615cc11bce06.png\"]', '2026-11-14 12:21:16', '2026-11-18 09:57:17', NULL),
(46, 8, 'ANR-SCRUB-MEN-03-OT -S', 1449.00, 1899.00, 25, '{\"Color\":\"OT Hunter Green\",\"Size\":\"S\"}', '#15803D', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(47, 8, 'ANR-SCRUB-MEN-03-OT -M', 1449.00, 1899.00, 25, '{\"Color\":\"OT Hunter Green\",\"Size\":\"M\"}', '#15803D', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(48, 8, 'ANR-SCRUB-MEN-03-OT -L', 1449.00, 1899.00, 25, '{\"Color\":\"OT Hunter Green\",\"Size\":\"L\"}', '#15803D', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(49, 8, 'ANR-SCRUB-MEN-03-OT -XL', 1449.00, 1899.00, 25, '{\"Color\":\"OT Hunter Green\",\"Size\":\"XL\"}', '#15803D', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(50, 8, 'ANR-SCRUB-MEN-03-OT -2XL', 1449.00, 1899.00, 25, '{\"Color\":\"OT Hunter Green\",\"Size\":\"2XL\"}', '#15803D', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(51, 8, 'ANR-SCRUB-MEN-03-SLA-S', 1449.00, 1899.00, 25, '{\"Color\":\"Slate Grey\",\"Size\":\"S\"}', '#64748B', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(52, 8, 'ANR-SCRUB-MEN-03-SLA-M', 1449.00, 1899.00, 25, '{\"Color\":\"Slate Grey\",\"Size\":\"M\"}', '#64748B', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:17', NULL),
(53, 8, 'ANR-SCRUB-MEN-03-SLA-L', 1449.00, 1899.00, 25, '{\"Color\":\"Slate Grey\",\"Size\":\"L\"}', '#64748B', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(54, 8, 'ANR-SCRUB-MEN-03-SLA-XL', 1449.00, 1899.00, 25, '{\"Color\":\"Slate Grey\",\"Size\":\"XL\"}', '#64748B', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(55, 8, 'ANR-SCRUB-MEN-03-SLA-2XL', 1449.00, 1899.00, 25, '{\"Color\":\"Slate Grey\",\"Size\":\"2XL\"}', '#64748B', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(56, 8, 'ANR-SCRUB-MEN-03-ROY-S', 1449.00, 1899.00, 25, '{\"Color\":\"Royal Blue\",\"Size\":\"S\"}', '#1E40AF', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(57, 8, 'ANR-SCRUB-MEN-03-ROY-M', 1449.00, 1899.00, 25, '{\"Color\":\"Royal Blue\",\"Size\":\"M\"}', '#1E40AF', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(58, 8, 'ANR-SCRUB-MEN-03-ROY-L', 1449.00, 1899.00, 25, '{\"Color\":\"Royal Blue\",\"Size\":\"L\"}', '#1E40AF', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(59, 8, 'ANR-SCRUB-MEN-03-ROY-XL', 1449.00, 1899.00, 25, '{\"Color\":\"Royal Blue\",\"Size\":\"XL\"}', '#1E40AF', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(60, 8, 'ANR-SCRUB-MEN-03-ROY-2XL', 1449.00, 1899.00, 25, '{\"Color\":\"Royal Blue\",\"Size\":\"2XL\"}', '#1E40AF', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p65-cargo-scrub-main.jpg\",\"/uploads/products/anr-p65-cargo-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(61, 9, 'ANR-SCRUB-OT-04-OT -S', 1199.00, 1599.00, 30, '{\"Color\":\"OT Hunter Green\",\"Size\":\"S\"}', '#15803D', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-19 10:10:02', NULL),
(62, 9, 'ANR-SCRUB-OT-04-OT -M', 1199.00, 1599.00, 30, '{\"Color\":\"OT Hunter Green\",\"Size\":\"M\"}', '#15803D', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(63, 9, 'ANR-SCRUB-OT-04-OT -L', 1199.00, 1599.00, 30, '{\"Color\":\"OT Hunter Green\",\"Size\":\"L\"}', '#15803D', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(64, 9, 'ANR-SCRUB-OT-04-OT -XL', 1199.00, 1599.00, 30, '{\"Color\":\"OT Hunter Green\",\"Size\":\"XL\"}', '#15803D', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(65, 9, 'ANR-SCRUB-OT-04-OT -2XL', 1199.00, 1599.00, 30, '{\"Color\":\"OT Hunter Green\",\"Size\":\"2XL\"}', '#15803D', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(66, 9, 'ANR-SCRUB-OT-04-CEI-S', 1199.00, 1599.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"S\"}', '#60A5FA', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(67, 9, 'ANR-SCRUB-OT-04-CEI-M', 1199.00, 1599.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"M\"}', '#60A5FA', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(68, 9, 'ANR-SCRUB-OT-04-CEI-L', 1199.00, 1599.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"L\"}', '#60A5FA', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(69, 9, 'ANR-SCRUB-OT-04-CEI-XL', 1199.00, 1599.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"XL\"}', '#60A5FA', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(70, 9, 'ANR-SCRUB-OT-04-CEI-2XL', 1199.00, 1599.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"2XL\"}', '#60A5FA', 'http://localhost:5000https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/yhgzu7dxamaoctkysa74.png\"]', '2026-11-14 12:21:16', '2026-11-18 09:57:31', NULL),
(71, 9, 'ANR-SCRUB-OT-04-NAV-S', 1199.00, 1599.00, 30, '{\"Color\":\"Navy Blue\",\"Size\":\"S\"}', '#1A175A', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(72, 9, 'ANR-SCRUB-OT-04-NAV-M', 1199.00, 1599.00, 30, '{\"Color\":\"Navy Blue\",\"Size\":\"M\"}', '#1A175A', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(73, 9, 'ANR-SCRUB-OT-04-NAV-L', 1199.00, 1599.00, 30, '{\"Color\":\"Navy Blue\",\"Size\":\"L\"}', '#1A175A', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(74, 9, 'ANR-SCRUB-OT-04-NAV-XL', 1199.00, 1599.00, 30, '{\"Color\":\"Navy Blue\",\"Size\":\"XL\"}', '#1A175A', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(75, 9, 'ANR-SCRUB-OT-04-NAV-2XL', 1199.00, 1599.00, 30, '{\"Color\":\"Navy Blue\",\"Size\":\"2XL\"}', '#1A175A', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906495/anr_garments/products/anr-p66-ot-scrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p66-ot-scrub-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(76, 10, 'ANR-APRON-DOC-01-CLI-S', 1399.00, 1799.00, 25, '{\"Color\":\"Clinical White\",\"Size\":\"S\"}', '#FFFFFF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906499/anr_garments/products/anr-p67-lab-coat-main.jpg', 10, '0%', '[\"/uploads/products/anr-p67-lab-coat-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-19 10:18:13', NULL),
(77, 10, 'ANR-APRON-DOC-01-CLI-M', 1399.00, 1799.00, 25, '{\"Color\":\"Clinical White\",\"Size\":\"M\"}', '#FFFFFF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906499/anr_garments/products/anr-p67-lab-coat-main.jpg', 10, '0%', '[\"/uploads/products/anr-p67-lab-coat-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(78, 10, 'ANR-APRON-DOC-01-CLI-L', 1399.00, 1799.00, 25, '{\"Color\":\"Clinical White\",\"Size\":\"L\"}', '#FFFFFF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906499/anr_garments/products/anr-p67-lab-coat-main.jpg', 10, '0%', '[\"/uploads/products/anr-p67-lab-coat-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(79, 10, 'ANR-APRON-DOC-01-CLI-XL', 1399.00, 1799.00, 25, '{\"Color\":\"Clinical White\",\"Size\":\"XL\"}', '#FFFFFF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906499/anr_garments/products/anr-p67-lab-coat-main.jpg', 10, '0%', '[\"/uploads/products/anr-p67-lab-coat-spec.jpg\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:18', NULL),
(80, 10, 'ANR-APRON-DOC-01-CLI-2XL', 1399.00, 1799.00, 25, '{\"Color\":\"Clinical White\",\"Size\":\"2XL\"}', '#FFFFFF', '/uploads/products/15e8b51b-940c-443e-a87d-84db7f462a7d.png', 10, '0%', '[\"/uploads/products/11a2e9ef-6329-4fa5-accd-617e1f486761.png\"]', '2026-11-14 12:21:16', '2026-11-18 09:57:55', NULL),
(81, 11, 'ANR-APRON-HLF-02-CLI-S', 899.00, 1199.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"S\"}', '#FFFFFF', '/uploads/products/anr-p68-half-sleeve-apron-main.jpg', 10, '0%', '[\"/uploads/products/anr-p68-half-sleeve-apron-spec.png\"]', '2026-11-14 12:21:16', '2026-11-19 10:17:11', NULL),
(82, 11, 'ANR-APRON-HLF-02-CLI-M', 899.00, 1199.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"M\"}', '#FFFFFF', '/uploads/products/anr-p68-half-sleeve-apron-main.jpg', 10, '0%', '[\"/uploads/products/anr-p68-half-sleeve-apron-main.jpg\",\"/uploads/products/anr-p68-half-sleeve-apron-spec.png\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:19', NULL),
(83, 11, 'ANR-APRON-HLF-02-CLI-L', 899.00, 1199.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"L\"}', '#FFFFFF', '/uploads/products/anr-p68-half-sleeve-apron-main.jpg', 10, '0%', '[\"/uploads/products/anr-p68-half-sleeve-apron-main.jpg\",\"/uploads/products/anr-p68-half-sleeve-apron-spec.png\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:19', NULL),
(84, 11, 'ANR-APRON-HLF-02-CLI-XL', 899.00, 1199.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"XL\"}', '#FFFFFF', '/uploads/products/anr-p68-half-sleeve-apron-main.jpg', 10, '0%', '[\"/uploads/products/anr-p68-half-sleeve-apron-main.jpg\",\"/uploads/products/anr-p68-half-sleeve-apron-spec.png\"]', '2026-11-14 12:21:16', '2026-11-16 06:35:19', NULL),
(85, 11, 'ANR-APRON-HLF-02-CLI-2XL', 899.00, 1199.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"2XL\"}', '#FFFFFF', 'http://localhost:5000/uploads/products/anr-p68-half-sleeve-apron-main.jpg', 10, '0%', '[\"/uploads/products/8a56116a-2f3d-4b19-ab76-bb10987fae24.png\"]', '2026-11-14 12:21:16', '2026-11-18 09:58:51', NULL),
(86, 12, 'ANR-APRON-WMN-03-CLI-S', 1449.00, 1899.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"S\"}', '#FFFFFF', '/uploads/products/anr-p69-womens-doctor-apron-main.jpg', 10, '0%', '[\"/uploads/products/anr-p69-womens-doctor-apron-spec.png\"]', '2026-11-14 12:21:17', '2026-11-19 10:16:35', NULL),
(87, 12, 'ANR-APRON-WMN-03-CLI-M', 1449.00, 1899.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"M\"}', '#FFFFFF', '/uploads/products/anr-p69-womens-doctor-apron-main.jpg', 10, '0%', '[\"/uploads/products/anr-p69-womens-doctor-apron-main.jpg\",\"/uploads/products/anr-p69-womens-doctor-apron-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:19', NULL),
(88, 12, 'ANR-APRON-WMN-03-CLI-L', 1449.00, 1899.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"L\"}', '#FFFFFF', '/uploads/products/anr-p69-womens-doctor-apron-main.jpg', 10, '0%', '[\"/uploads/products/anr-p69-womens-doctor-apron-main.jpg\",\"/uploads/products/anr-p69-womens-doctor-apron-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:19', NULL),
(89, 12, 'ANR-APRON-WMN-03-CLI-XL', 1449.00, 1899.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"XL\"}', '#FFFFFF', '/uploads/products/anr-p69-womens-doctor-apron-main.jpg', 10, '0%', '[\"/uploads/products/anr-p69-womens-doctor-apron-main.jpg\",\"/uploads/products/anr-p69-womens-doctor-apron-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:19', NULL),
(90, 12, 'ANR-APRON-WMN-03-CLI-2XL', 1449.00, 1899.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"2XL\"}', '#FFFFFF', 'http://localhost:5000/uploads/products/anr-p69-womens-doctor-apron-main.jpg', 10, '0%', '[\"/uploads/products/1caab93e-3ed1-49c1-a351-306f67b588c8.png\"]', '2026-11-14 12:21:17', '2026-11-18 09:59:25', NULL),
(91, 13, 'ANR-APRON-EXC-04-CLI-S', 1299.00, 1699.00, 25, '{\"Color\":\"Clinical White\",\"Size\":\"S\"}', '#FFFFFF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906499/anr_garments/products/anr-p67-lab-coat-main.jpg', 10, '0%', '[\"/uploads/products/anr-p67-lab-coat-spec.jpg\"]', '2026-11-14 12:21:17', '2026-11-19 10:15:49', NULL),
(92, 13, 'ANR-APRON-EXC-04-CLI-M', 1299.00, 1699.00, 25, '{\"Color\":\"Clinical White\",\"Size\":\"M\"}', '#FFFFFF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906499/anr_garments/products/anr-p67-lab-coat-main.jpg', 10, '0%', '[\"/uploads/products/anr-p67-lab-coat-spec.jpg\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:19', NULL),
(93, 13, 'ANR-APRON-EXC-04-CLI-L', 1299.00, 1699.00, 25, '{\"Color\":\"Clinical White\",\"Size\":\"L\"}', '#FFFFFF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906499/anr_garments/products/anr-p67-lab-coat-main.jpg', 10, '0%', '[\"/uploads/products/anr-p67-lab-coat-spec.jpg\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:19', NULL),
(94, 13, 'ANR-APRON-EXC-04-CLI-XL', 1299.00, 1699.00, 25, '{\"Color\":\"Clinical White\",\"Size\":\"XL\"}', '#FFFFFF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906499/anr_garments/products/anr-p67-lab-coat-main.jpg', 10, '0%', '[\"/uploads/products/anr-p67-lab-coat-spec.jpg\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:19', NULL),
(95, 13, 'ANR-APRON-EXC-04-CLI-2XL', 1299.00, 1699.00, 25, '{\"Color\":\"Clinical White\",\"Size\":\"2XL\"}', '#FFFFFF', '/uploads/products/b2bf9bc2-c2b3-403d-a9b7-838893e3c0e6.png', 10, '0%', '[\"/uploads/products/77e26a5d-c13d-4416-a342-85e760820aa7.png\"]', '2026-11-14 12:21:17', '2026-11-18 09:55:45', NULL),
(116, 15, 'ANR-USCRUB-WMN-02-ROY-S', 749.00, 1049.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"S\"}', '#1E40AF', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-18 12:35:47', NULL),
(117, 15, 'ANR-USCRUB-WMN-02-ROY-M', 749.00, 1049.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"M\"}', '#1E40AF', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(118, 15, 'ANR-USCRUB-WMN-02-ROY-L', 749.00, 1049.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"L\"}', '#1E40AF', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(119, 15, 'ANR-USCRUB-WMN-02-ROY-XL', 749.00, 1049.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"XL\"}', '#1E40AF', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(120, 15, 'ANR-USCRUB-WMN-02-ROY-2XL', 749.00, 1049.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"2XL\"}', '#1E40AF', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(121, 15, 'ANR-USCRUB-WMN-02-MID-S', 749.00, 1049.00, 30, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"S\"}', '#0F172A', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(122, 15, 'ANR-USCRUB-WMN-02-MID-M', 749.00, 1049.00, 30, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"M\"}', '#0F172A', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(123, 15, 'ANR-USCRUB-WMN-02-MID-L', 749.00, 1049.00, 30, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"L\"}', '#0F172A', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(124, 15, 'ANR-USCRUB-WMN-02-MID-XL', 749.00, 1049.00, 30, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"XL\"}', '#0F172A', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(125, 15, 'ANR-USCRUB-WMN-02-MID-2XL', 749.00, 1049.00, 30, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"2XL\"}', '#0F172A', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(126, 15, 'ANR-USCRUB-WMN-02-CLI-S', 749.00, 1049.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"S\"}', '#FFFFFF', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(127, 15, 'ANR-USCRUB-WMN-02-CLI-M', 749.00, 1049.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"M\"}', '#FFFFFF', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(128, 15, 'ANR-USCRUB-WMN-02-CLI-L', 749.00, 1049.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"L\"}', '#FFFFFF', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(129, 15, 'ANR-USCRUB-WMN-02-CLI-XL', 749.00, 1049.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"XL\"}', '#FFFFFF', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/anr-p72-womens-underscrub-main.jpg\",\"/uploads/products/anr-p72-womens-underscrub-spec.png\"]', '2026-11-14 12:21:17', '2026-11-16 06:35:20', NULL),
(130, 15, 'ANR-USCRUB-WMN-02-CLI-2XL', 749.00, 1049.00, 30, '{\"Color\":\"Clinical White\",\"Size\":\"2XL\"}', '#FFFFFF', 'http://localhost:5000/uploads/products/anr-p72-womens-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/8393e1fa-a4e9-4ea3-92aa-1414b32a8f36.jpg\"]', '2026-11-14 12:21:17', '2026-11-18 09:56:01', NULL),
(216, 7, 'ANR-SCRUB-WMN-02-ROY-S', 1399.00, 1849.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"S\"}', '#1E40AF', '/uploads/products/anr-womens-scrub-ceil.jpg', 10, '0%', '[\"/uploads/products/anr-womens-scrub-ceil.jpg\",\"/uploads/products/anr-mens-scrub-navy.jpg\"]', '2026-11-16 06:27:16', '2026-11-16 06:27:16', NULL),
(217, 7, 'ANR-SCRUB-WMN-02-ROY-M', 1399.00, 1849.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"M\"}', '#1E40AF', '/uploads/products/anr-womens-scrub-ceil.jpg', 10, '0%', '[\"/uploads/products/anr-womens-scrub-ceil.jpg\",\"/uploads/products/anr-mens-scrub-navy.jpg\"]', '2026-11-16 06:27:16', '2026-11-16 06:27:16', NULL),
(218, 7, 'ANR-SCRUB-WMN-02-ROY-L', 1399.00, 1849.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"L\"}', '#1E40AF', '/uploads/products/anr-womens-scrub-ceil.jpg', 10, '0%', '[\"/uploads/products/anr-womens-scrub-ceil.jpg\",\"/uploads/products/anr-mens-scrub-navy.jpg\"]', '2026-11-16 06:27:16', '2026-11-16 06:27:16', NULL),
(219, 7, 'ANR-SCRUB-WMN-02-ROY-XL', 1399.00, 1849.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"XL\"}', '#1E40AF', '/uploads/products/anr-womens-scrub-ceil.jpg', 10, '0%', '[\"/uploads/products/anr-womens-scrub-ceil.jpg\",\"/uploads/products/anr-mens-scrub-navy.jpg\"]', '2026-11-16 06:27:16', '2026-11-16 06:27:16', NULL),
(220, 7, 'ANR-SCRUB-WMN-02-ROY-2XL', 1399.00, 1849.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"2XL\"}', '#1E40AF', '/uploads/products/anr-womens-scrub-ceil.jpg', 10, '0%', '[\"/uploads/products/anr-womens-scrub-ceil.jpg\",\"/uploads/products/anr-mens-scrub-navy.jpg\"]', '2026-11-16 06:27:16', '2026-11-16 06:27:16', NULL),
(246, 24, 'ANR-PT-GOWN-01-CEI-S', 499.00, 699.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"S\"}', '#60A5FA', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:18', '2026-11-16 06:35:21', NULL),
(247, 24, 'ANR-PT-GOWN-01-CEI-M', 499.00, 699.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"M\"}', '#60A5FA', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:18', '2026-11-16 06:35:21', NULL),
(248, 24, 'ANR-PT-GOWN-01-CEI-L', 499.00, 699.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"L\"}', '#60A5FA', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:18', '2026-11-16 06:35:21', NULL),
(249, 24, 'ANR-PT-GOWN-01-CEI-XL', 499.00, 699.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"XL\"}', '#60A5FA', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:18', '2026-11-16 06:35:21', NULL),
(250, 24, 'ANR-PT-GOWN-01-CEI-2XL', 499.00, 699.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"2XL\"}', '#60A5FA', 'http://localhost:5000/uploads/products/09ec77a7-36e3-4f41-8f39-d42c0a2ca0b3.jpg', 10, '0%', '[\"/uploads/products/37f696ac-926e-4022-921c-282d46ef57b1.png\"]', '2026-11-16 06:27:18', '2026-11-18 09:54:53', NULL),
(251, 24, 'ANR-PT-GOWN-01-TEA-S', 499.00, 699.00, 30, '{\"Color\":\"Teal Green\",\"Size\":\"S\"}', '#0D9488', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:18', '2026-11-16 06:35:21', NULL),
(252, 24, 'ANR-PT-GOWN-01-TEA-M', 499.00, 699.00, 30, '{\"Color\":\"Teal Green\",\"Size\":\"M\"}', '#0D9488', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:18', '2026-11-16 06:35:21', NULL),
(253, 24, 'ANR-PT-GOWN-01-TEA-L', 499.00, 699.00, 30, '{\"Color\":\"Teal Green\",\"Size\":\"L\"}', '#0D9488', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:18', '2026-11-16 06:35:21', NULL),
(254, 24, 'ANR-PT-GOWN-01-TEA-XL', 499.00, 699.00, 30, '{\"Color\":\"Teal Green\",\"Size\":\"XL\"}', '#0D9488', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:18', '2026-11-16 06:35:21', NULL),
(255, 24, 'ANR-PT-GOWN-01-TEA-2XL', 499.00, 699.00, 30, '{\"Color\":\"Teal Green\",\"Size\":\"2XL\"}', '#0D9488', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:18', '2026-11-16 06:35:21', NULL),
(256, 24, 'ANR-PT-GOWN-01-PAS-S', 499.00, 699.00, 30, '{\"Color\":\"Pastel Grey\",\"Size\":\"S\"}', '#E2E8F0', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:18', '2026-11-16 06:35:21', NULL),
(257, 24, 'ANR-PT-GOWN-01-PAS-M', 499.00, 699.00, 30, '{\"Color\":\"Pastel Grey\",\"Size\":\"M\"}', '#E2E8F0', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(258, 24, 'ANR-PT-GOWN-01-PAS-L', 499.00, 699.00, 30, '{\"Color\":\"Pastel Grey\",\"Size\":\"L\"}', '#E2E8F0', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(259, 24, 'ANR-PT-GOWN-01-PAS-XL', 499.00, 699.00, 30, '{\"Color\":\"Pastel Grey\",\"Size\":\"XL\"}', '#E2E8F0', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(260, 24, 'ANR-PT-GOWN-01-PAS-2XL', 499.00, 699.00, 30, '{\"Color\":\"Pastel Grey\",\"Size\":\"2XL\"}', '#E2E8F0', '/uploads/products/anr-p74-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p74-patient-gown-main.jpg\",\"/uploads/products/anr-p74-patient-gown-spec.jpg\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(261, 25, 'ANR-PT-OT-03-OT -S', 549.00, 749.00, 30, '{\"Color\":\"OT Hunter Green\",\"Size\":\"S\"}', '#15803D', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p76-ot-patient-gown-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(262, 25, 'ANR-PT-OT-03-OT -M', 549.00, 749.00, 30, '{\"Color\":\"OT Hunter Green\",\"Size\":\"M\"}', '#15803D', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p76-ot-patient-gown-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(263, 25, 'ANR-PT-OT-03-OT -L', 549.00, 749.00, 30, '{\"Color\":\"OT Hunter Green\",\"Size\":\"L\"}', '#15803D', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p76-ot-patient-gown-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(264, 25, 'ANR-PT-OT-03-OT -XL', 549.00, 749.00, 30, '{\"Color\":\"OT Hunter Green\",\"Size\":\"XL\"}', '#15803D', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p76-ot-patient-gown-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(265, 25, 'ANR-PT-OT-03-OT -2XL', 549.00, 749.00, 30, '{\"Color\":\"OT Hunter Green\",\"Size\":\"2XL\"}', '#15803D', 'http://localhost:5000https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/d45c6320-95ce-4475-a478-7badcfc8f649.png\"]', '2026-11-16 06:27:19', '2026-11-18 09:52:35', NULL),
(266, 25, 'ANR-PT-OT-03-ROY-S', 549.00, 749.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"S\"}', '#1E40AF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p76-ot-patient-gown-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(267, 25, 'ANR-PT-OT-03-ROY-M', 549.00, 749.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"M\"}', '#1E40AF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p76-ot-patient-gown-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(268, 25, 'ANR-PT-OT-03-ROY-L', 549.00, 749.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"L\"}', '#1E40AF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p76-ot-patient-gown-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(269, 25, 'ANR-PT-OT-03-ROY-XL', 549.00, 749.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"XL\"}', '#1E40AF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p76-ot-patient-gown-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(270, 25, 'ANR-PT-OT-03-ROY-2XL', 549.00, 749.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"2XL\"}', '#1E40AF', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p76-ot-patient-gown-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:21', NULL),
(281, 27, 'ANR-PT-SET-02-CEI-S', 799.00, 1099.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"S\"}', '#60A5FA', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-20 07:48:56', NULL),
(282, 27, 'ANR-PT-SET-02-CEI-M', 799.00, 1099.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"M\"}', '#60A5FA', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(283, 27, 'ANR-PT-SET-02-CEI-L', 799.00, 1099.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"L\"}', '#60A5FA', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(284, 27, 'ANR-PT-SET-02-CEI-XL', 799.00, 1099.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"XL\"}', '#60A5FA', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(285, 27, 'ANR-PT-SET-02-CEI-2XL', 799.00, 1099.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"2XL\"}', '#60A5FA', 'http://localhost:5000/uploads/products/77fc5964-7c94-4924-a551-64bece726634.jpg', 10, '0%', '[\"/uploads/products/leradvov5spyo7lncynt.png\"]', '2026-11-16 06:27:19', '2026-11-18 09:54:37', NULL),
(286, 27, 'ANR-PT-SET-02-ROY-S', 799.00, 1099.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"S\"}', '#1E40AF', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(287, 27, 'ANR-PT-SET-02-ROY-M', 799.00, 1099.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"M\"}', '#1E40AF', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(288, 27, 'ANR-PT-SET-02-ROY-L', 799.00, 1099.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"L\"}', '#1E40AF', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(289, 27, 'ANR-PT-SET-02-ROY-XL', 799.00, 1099.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"XL\"}', '#1E40AF', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(290, 27, 'ANR-PT-SET-02-ROY-2XL', 799.00, 1099.00, 30, '{\"Color\":\"Royal Blue\",\"Size\":\"2XL\"}', '#1E40AF', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(291, 27, 'ANR-PT-SET-02-SLA-S', 799.00, 1099.00, 30, '{\"Color\":\"Slate Grey\",\"Size\":\"S\"}', '#64748B', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(292, 27, 'ANR-PT-SET-02-SLA-M', 799.00, 1099.00, 30, '{\"Color\":\"Slate Grey\",\"Size\":\"M\"}', '#64748B', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(293, 27, 'ANR-PT-SET-02-SLA-L', 799.00, 1099.00, 30, '{\"Color\":\"Slate Grey\",\"Size\":\"L\"}', '#64748B', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(294, 27, 'ANR-PT-SET-02-SLA-XL', 799.00, 1099.00, 30, '{\"Color\":\"Slate Grey\",\"Size\":\"XL\"}', '#64748B', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(295, 27, 'ANR-PT-SET-02-SLA-2XL', 799.00, 1099.00, 30, '{\"Color\":\"Slate Grey\",\"Size\":\"2XL\"}', '#64748B', '/uploads/products/anr-p75-patient-pant-shirt-main.jpg', 10, '0%', '[\"/uploads/products/anr-p75-patient-pant-shirt-main.jpg\",\"/uploads/products/anr-p75-patient-pant-shirt-spec.png\"]', '2026-11-16 06:27:19', '2026-11-16 06:35:22', NULL),
(306, 29, 'ANR-PT-MAT-04-1-MAT-S', 529.00, 729.00, 30, '{\"Color\":\"Maternity Pink\",\"Size\":\"S\"}', '#F472B6', '/uploads/products/anr-p77-maternity-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p77-maternity-gown-main.jpg\",\"/uploads/products/anr-p77-maternity-gown-spec.png\"]', '2026-11-16 06:35:22', '2026-11-16 06:35:22', NULL),
(307, 29, 'ANR-PT-MAT-04-1-MAT-M', 529.00, 729.00, 30, '{\"Color\":\"Maternity Pink\",\"Size\":\"M\"}', '#F472B6', '/uploads/products/anr-p77-maternity-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p77-maternity-gown-main.jpg\",\"/uploads/products/anr-p77-maternity-gown-spec.png\"]', '2026-11-16 06:35:22', '2026-11-16 06:35:22', NULL),
(308, 29, 'ANR-PT-MAT-04-1-MAT-L', 529.00, 729.00, 30, '{\"Color\":\"Maternity Pink\",\"Size\":\"L\"}', '#F472B6', '/uploads/products/anr-p77-maternity-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p77-maternity-gown-main.jpg\",\"/uploads/products/anr-p77-maternity-gown-spec.png\"]', '2026-11-16 06:35:22', '2026-11-16 06:35:22', NULL),
(309, 29, 'ANR-PT-MAT-04-1-MAT-XL', 529.00, 729.00, 30, '{\"Color\":\"Maternity Pink\",\"Size\":\"XL\"}', '#F472B6', '/uploads/products/anr-p77-maternity-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p77-maternity-gown-main.jpg\",\"/uploads/products/anr-p77-maternity-gown-spec.png\"]', '2026-11-16 06:35:22', '2026-11-16 06:35:22', NULL),
(310, 29, 'ANR-PT-MAT-04-1-MAT-2XL', 529.00, 729.00, 30, '{\"Color\":\"Maternity Pink\",\"Size\":\"2XL\"}', '#F472B6', '/uploads/products/anr-p77-maternity-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p77-maternity-gown-main.jpg\",\"/uploads/products/anr-p77-maternity-gown-spec.png\"]', '2026-11-16 06:35:22', '2026-11-16 06:35:22', NULL),
(311, 29, 'ANR-PT-MAT-04-1-CEI-S', 529.00, 729.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"S\"}', '#60A5FA', '/uploads/products/anr-p77-maternity-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p77-maternity-gown-main.jpg\",\"/uploads/products/anr-p77-maternity-gown-spec.png\"]', '2026-11-16 06:35:22', '2026-11-16 06:35:22', NULL),
(312, 29, 'ANR-PT-MAT-04-1-CEI-M', 529.00, 729.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"M\"}', '#60A5FA', '/uploads/products/anr-p77-maternity-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p77-maternity-gown-main.jpg\",\"/uploads/products/anr-p77-maternity-gown-spec.png\"]', '2026-11-16 06:35:22', '2026-11-16 06:35:22', NULL),
(313, 29, 'ANR-PT-MAT-04-1-CEI-L', 529.00, 729.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"L\"}', '#60A5FA', '/uploads/products/anr-p77-maternity-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p77-maternity-gown-main.jpg\",\"/uploads/products/anr-p77-maternity-gown-spec.png\"]', '2026-11-16 06:35:22', '2026-11-16 06:35:22', NULL),
(314, 29, 'ANR-PT-MAT-04-1-CEI-XL', 529.00, 729.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"XL\"}', '#60A5FA', '/uploads/products/anr-p77-maternity-gown-main.jpg', 10, '0%', '[\"/uploads/products/anr-p77-maternity-gown-main.jpg\",\"/uploads/products/anr-p77-maternity-gown-spec.png\"]', '2026-11-16 06:35:22', '2026-11-16 06:35:22', NULL),
(315, 29, 'ANR-PT-MAT-04-1-CEI-2XL', 529.00, 729.00, 30, '{\"Color\":\"Ceil Blue\",\"Size\":\"2XL\",\"pockets\":\"3 Pocket\"}', '#60A5FA', 'http://localhost:5000/uploads/products/anr-p77-maternity-gown-main.jpg', 10, '0%', '[\"/uploads/products/4bf83ec8-2b09-457c-b6fd-3cbaaaaebd8e.png\"]', '2026-11-16 06:35:22', '2026-11-18 09:52:10', NULL);
INSERT INTO `productvariants` (`id`, `productId`, `sku`, `price`, `mrp`, `stock`, `attributes`, `colorHex`, `image`, `lowStockThreshold`, `gstRate`, `images`, `createdAt`, `updatedAt`, `customEmbroidery`) VALUES
(316, 30, 'ANR-USCRUB-MEN-03-SLA-S', 649.00, 899.00, 100, '{\"Color\":\"Slate Grey\",\"Size\":\"S\"}', '#64748B', 'https://anr-garments-api-n0gf.onrender.com/uploads/products/ca438ae2-3d50-41be-bea5-816ebe007484.png', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-20 07:28:45', NULL),
(317, 30, 'ANR-USCRUB-MEN-03-SLA-M', 649.00, 899.00, 100, '{\"Color\":\"Slate Grey\",\"Size\":\"M\"}', '#64748B', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(318, 30, 'ANR-USCRUB-MEN-03-SLA-L', 649.00, 899.00, 100, '{\"Color\":\"Slate Grey\",\"Size\":\"L\"}', '#64748B', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(319, 30, 'ANR-USCRUB-MEN-03-SLA-XL', 649.00, 899.00, 100, '{\"Color\":\"Slate Grey\",\"Size\":\"XL\"}', '#64748B', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(320, 30, 'ANR-USCRUB-MEN-03-SLA-2XL', 649.00, 899.00, 100, '{\"Color\":\"Slate Grey\",\"Size\":\"2XL\"}', '#64748B', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(321, 30, 'ANR-USCRUB-MEN-03-NAV-S', 649.00, 899.00, 100, '{\"Color\":\"Navy Blue\",\"Size\":\"S\"}', '#1A175A', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(322, 30, 'ANR-USCRUB-MEN-03-NAV-M', 649.00, 899.00, 100, '{\"Color\":\"Navy Blue\",\"Size\":\"M\"}', '#1A175A', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(323, 30, 'ANR-USCRUB-MEN-03-NAV-L', 649.00, 899.00, 100, '{\"Color\":\"Navy Blue\",\"Size\":\"L\"}', '#1A175A', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(324, 30, 'ANR-USCRUB-MEN-03-NAV-XL', 649.00, 899.00, 100, '{\"Color\":\"Navy Blue\",\"Size\":\"XL\"}', '#1A175A', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(325, 30, 'ANR-USCRUB-MEN-03-NAV-2XL', 649.00, 899.00, 100, '{\"Color\":\"Navy Blue\",\"Size\":\"2XL\"}', '#1A175A', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(326, 30, 'ANR-USCRUB-MEN-03-MID-S', 649.00, 899.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"S\"}', '#0F172A', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(327, 30, 'ANR-USCRUB-MEN-03-MID-M', 649.00, 899.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"M\"}', '#0F172A', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(328, 30, 'ANR-USCRUB-MEN-03-MID-L', 649.00, 899.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"L\"}', '#0F172A', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(329, 30, 'ANR-USCRUB-MEN-03-MID-XL', 649.00, 899.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"XL\"}', '#0F172A', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(330, 30, 'ANR-USCRUB-MEN-03-MID-2XL', 649.00, 899.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"2XL\"}', '#0F172A', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/g27mnsxe1jbdzoqpxxmj.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(331, 31, 'ANR-USCRUB-UNI-01-NAV-S', 699.00, 949.00, 100, '{\"Color\":\"Navy Blue\",\"Size\":\"S\"}', '#1A175A', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-20 07:31:29', NULL),
(332, 31, 'ANR-USCRUB-UNI-01-NAV-M', 699.00, 949.00, 100, '{\"Color\":\"Navy Blue\",\"Size\":\"M\"}', '#1A175A', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(333, 31, 'ANR-USCRUB-UNI-01-NAV-L', 699.00, 949.00, 100, '{\"Color\":\"Navy Blue\",\"Size\":\"L\"}', '#1A175A', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(334, 31, 'ANR-USCRUB-UNI-01-NAV-XL', 699.00, 949.00, 100, '{\"Color\":\"Navy Blue\",\"Size\":\"XL\"}', '#1A175A', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(335, 31, 'ANR-USCRUB-UNI-01-NAV-2XL', 699.00, 949.00, 100, '{\"Color\":\"Navy Blue\",\"Size\":\"2XL\"}', '#1A175A', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(336, 31, 'ANR-USCRUB-UNI-01-MID-S', 699.00, 949.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"S\"}', '#0F172A', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(337, 31, 'ANR-USCRUB-UNI-01-MID-M', 699.00, 949.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"M\"}', '#0F172A', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(338, 31, 'ANR-USCRUB-UNI-01-MID-L', 699.00, 949.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"L\"}', '#0F172A', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(339, 31, 'ANR-USCRUB-UNI-01-MID-XL', 699.00, 949.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"XL\"}', '#0F172A', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(340, 31, 'ANR-USCRUB-UNI-01-MID-2XL', 699.00, 949.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"2XL\"}', '#0F172A', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(341, 31, 'ANR-USCRUB-UNI-01-CLI-S', 699.00, 949.00, 100, '{\"Color\":\"Clinical White\",\"Size\":\"S\"}', '#FFFFFF', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(342, 31, 'ANR-USCRUB-UNI-01-CLI-M', 699.00, 949.00, 100, '{\"Color\":\"Clinical White\",\"Size\":\"M\"}', '#FFFFFF', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(343, 31, 'ANR-USCRUB-UNI-01-CLI-L', 699.00, 949.00, 100, '{\"Color\":\"Clinical White\",\"Size\":\"L\"}', '#FFFFFF', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(344, 31, 'ANR-USCRUB-UNI-01-CLI-XL', 699.00, 949.00, 100, '{\"Color\":\"Clinical White\",\"Size\":\"XL\"}', '#FFFFFF', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(345, 31, 'ANR-USCRUB-UNI-01-CLI-2XL', 699.00, 949.00, 100, '{\"Color\":\"Clinical White\",\"Size\":\"2XL\"}', '#FFFFFF', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(346, 31, 'ANR-USCRUB-UNI-01-SLA-S', 699.00, 949.00, 100, '{\"Color\":\"Slate Grey\",\"Size\":\"S\"}', '#64748B', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(347, 31, 'ANR-USCRUB-UNI-01-SLA-M', 699.00, 949.00, 100, '{\"Color\":\"Slate Grey\",\"Size\":\"M\"}', '#64748B', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(348, 31, 'ANR-USCRUB-UNI-01-SLA-L', 699.00, 949.00, 100, '{\"Color\":\"Slate Grey\",\"Size\":\"L\"}', '#64748B', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(349, 31, 'ANR-USCRUB-UNI-01-SLA-XL', 699.00, 949.00, 100, '{\"Color\":\"Slate Grey\",\"Size\":\"XL\"}', '#64748B', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(350, 31, 'ANR-USCRUB-UNI-01-SLA-2XL', 699.00, 949.00, 100, '{\"Color\":\"Slate Grey\",\"Size\":\"2XL\"}', '#64748B', '/uploads/products/anr-p71-long-sleeve-underscrub-main.jpg', 10, '0%', '[\"/uploads/products/fbtggahvn9c5vqw5fzgt.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(351, 32, 'ANR-USCRUB-WMN-04-MID-S', 729.00, 999.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"S\"}', '#0F172A', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(352, 32, 'ANR-USCRUB-WMN-04-MID-M', 729.00, 999.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"M\"}', '#0F172A', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(353, 32, 'ANR-USCRUB-WMN-04-MID-L', 729.00, 999.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"L\"}', '#0F172A', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(354, 32, 'ANR-USCRUB-WMN-04-MID-XL', 729.00, 999.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"XL\"}', '#0F172A', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(355, 32, 'ANR-USCRUB-WMN-04-MID-2XL', 729.00, 999.00, 100, '{\"Color\":\"Midnight Charcoal\",\"Size\":\"2XL\"}', '#0F172A', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(356, 32, 'ANR-USCRUB-WMN-04-ROY-S', 729.00, 999.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"S\"}', '#1E40AF', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(357, 32, 'ANR-USCRUB-WMN-04-ROY-M', 729.00, 999.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"M\"}', '#1E40AF', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(358, 32, 'ANR-USCRUB-WMN-04-ROY-L', 729.00, 999.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"L\"}', '#1E40AF', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(359, 32, 'ANR-USCRUB-WMN-04-ROY-XL', 729.00, 999.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"XL\"}', '#1E40AF', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(360, 32, 'ANR-USCRUB-WMN-04-ROY-2XL', 729.00, 999.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"2XL\"}', '#1E40AF', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(361, 32, 'ANR-USCRUB-WMN-04-CLI-S', 729.00, 999.00, 100, '{\"Color\":\"Clinical White\",\"Size\":\"S\"}', '#FFFFFF', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(362, 32, 'ANR-USCRUB-WMN-04-CLI-M', 729.00, 999.00, 100, '{\"Color\":\"Clinical White\",\"Size\":\"M\"}', '#FFFFFF', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(363, 32, 'ANR-USCRUB-WMN-04-CLI-L', 729.00, 999.00, 100, '{\"Color\":\"Clinical White\",\"Size\":\"L\"}', '#FFFFFF', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(364, 32, 'ANR-USCRUB-WMN-04-CLI-XL', 729.00, 999.00, 100, '{\"Color\":\"Clinical White\",\"Size\":\"XL\"}', '#FFFFFF', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(365, 32, 'ANR-USCRUB-WMN-04-CLI-2XL', 729.00, 999.00, 100, '{\"Color\":\"Clinical White\",\"Size\":\"2XL\"}', '#FFFFFF', '/uploads/products/anr-womens-underscrub.jpg', 10, '0%', '[\"/uploads/products/anr-womens-underscrub.jpg\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(366, 33, 'ANR-PT-GOWN-05-CEI-Regular', 579.00, 799.00, 100, '{\"Color\":\"Ceil Blue\",\"Size\":\"Regular\"}', '#60A5FA', '/uploads/products/anr-patient-gown-blue.jpg', 10, '0%', '[\"/uploads/products/sv1ewcx769qsrgktlwf4.png\"]', '2026-11-18 15:58:34', '2026-11-19 10:34:18', NULL),
(367, 33, 'ANR-PT-GOWN-05-CEI-Large', 579.00, 799.00, 100, '{\"Color\":\"Ceil Blue\",\"Size\":\"Large\"}', '#60A5FA', '/uploads/products/anr-patient-gown-blue.jpg', 10, '0%', '[\"/uploads/products/sv1ewcx769qsrgktlwf4.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(368, 33, 'ANR-PT-GOWN-05-CEI-XL', 579.00, 799.00, 100, '{\"Color\":\"Ceil Blue\",\"Size\":\"XL\"}', '#60A5FA', '/uploads/products/anr-patient-gown-blue.jpg', 10, '0%', '[\"/uploads/products/sv1ewcx769qsrgktlwf4.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(369, 33, 'ANR-PT-GOWN-05-ROY-Regular', 579.00, 799.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"Regular\"}', '#1E40AF', '/uploads/products/anr-patient-gown-blue.jpg', 10, '0%', '[\"/uploads/products/sv1ewcx769qsrgktlwf4.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(370, 33, 'ANR-PT-GOWN-05-ROY-Large', 579.00, 799.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"Large\"}', '#1E40AF', '/uploads/products/anr-patient-gown-blue.jpg', 10, '0%', '[\"/uploads/products/sv1ewcx769qsrgktlwf4.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(371, 33, 'ANR-PT-GOWN-05-ROY-XL', 579.00, 799.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"XL\"}', '#1E40AF', '/uploads/products/anr-patient-gown-blue.jpg', 10, '0%', '[\"/uploads/products/sv1ewcx769qsrgktlwf4.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(382, 35, 'ANR-PT-SET-07-CEI-S', 829.00, 1129.00, 100, '{\"Color\":\"Ceil Blue\",\"Size\":\"S\"}', '#60A5FA', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 10:41:10', NULL),
(383, 35, 'ANR-PT-SET-07-CEI-M', 829.00, 1129.00, 100, '{\"Color\":\"Ceil Blue\",\"Size\":\"M\"}', '#60A5FA', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(384, 35, 'ANR-PT-SET-07-CEI-L', 829.00, 1129.00, 100, '{\"Color\":\"Ceil Blue\",\"Size\":\"L\"}', '#60A5FA', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(385, 35, 'ANR-PT-SET-07-CEI-XL', 829.00, 1129.00, 100, '{\"Color\":\"Ceil Blue\",\"Size\":\"XL\"}', '#60A5FA', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(386, 35, 'ANR-PT-SET-07-CEI-2XL', 829.00, 1129.00, 100, '{\"Color\":\"Ceil Blue\",\"Size\":\"2XL\"}', '#60A5FA', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(387, 35, 'ANR-PT-SET-07-ROY-S', 829.00, 1129.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"S\"}', '#1E40AF', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(388, 35, 'ANR-PT-SET-07-ROY-M', 829.00, 1129.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"M\"}', '#1E40AF', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(389, 35, 'ANR-PT-SET-07-ROY-L', 829.00, 1129.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"L\"}', '#1E40AF', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(390, 35, 'ANR-PT-SET-07-ROY-XL', 829.00, 1129.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"XL\"}', '#1E40AF', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(391, 35, 'ANR-PT-SET-07-ROY-2XL', 829.00, 1129.00, 100, '{\"Color\":\"Royal Blue\",\"Size\":\"2XL\"}', '#1E40AF', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(392, 35, 'ANR-PT-SET-07-BUR-S', 829.00, 1129.00, 100, '{\"Color\":\"Burgundy / Wine\",\"Size\":\"S\"}', '#831843', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(393, 35, 'ANR-PT-SET-07-BUR-M', 829.00, 1129.00, 100, '{\"Color\":\"Burgundy / Wine\",\"Size\":\"M\"}', '#831843', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(394, 35, 'ANR-PT-SET-07-BUR-L', 829.00, 1129.00, 100, '{\"Color\":\"Burgundy / Wine\",\"Size\":\"L\"}', '#831843', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(395, 35, 'ANR-PT-SET-07-BUR-XL', 829.00, 1129.00, 100, '{\"Color\":\"Burgundy / Wine\",\"Size\":\"XL\"}', '#831843', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(396, 35, 'ANR-PT-SET-07-BUR-2XL', 829.00, 1129.00, 100, '{\"Color\":\"Burgundy / Wine\",\"Size\":\"2XL\"}', '#831843', '/uploads/products/anr-patient-pant-shirt-blue.jpg', 10, '0%', '[\"/uploads/products/zxn6mu0kpsjri3xrrztw.png\"]', '2026-11-18 15:58:34', '2026-11-18 15:58:34', NULL),
(90002, 120001, 'SKU-P-V1', 350.00, 450.00, 350, '{\"Size\":\"FREE SIZE\"}', NULL, '/uploads/products/215b0058-aa6a-4a9c-9144-56b6b787b6bb.png', 10, '0%', '[\"/uploads/products/kkpxgjskkyqsyjainwwt.png\"]', '2026-11-19 10:33:18', '2026-11-19 10:33:18', NULL),
(120002, 150001, 'SKU-P-V1-1', 350.00, 450.00, 5, '{\"Size\":\"XS\"}', NULL, 'https://anr-garments-api-n0gf.onrender.com/uploads/products/fa2f3484-7b70-46d6-9eb3-98a6e93bcacf.png', 10, '0%', '[\"/uploads/products/nrudbzhelkjpicvy1dgh.png\"]', '2026-11-20 07:39:19', '2026-11-20 07:45:40', NULL),
(120003, 150002, 'SKU-P-V1-2', 350.00, 450.00, 5, '{\"Size\":\"XS\"}', NULL, '/uploads/products/6e6b5233-2674-42bf-a22c-9a2920627816.png', 10, '0%', '[\"/uploads/products/wefds4sheadgrmwedjlh.png\"]', '2026-11-20 07:40:27', '2026-12-07 11:09:35', '{\"enabled\":true,\"top\":{\"enabled\":true,\"image\":null},\"bottom\":{\"enabled\":true,\"image\":null}}');

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

CREATE TABLE `reviews` (
  `id` int(11) NOT NULL,
  `productId` int(11) NOT NULL,
  `customerId` int(11) NOT NULL,
  `orderId` int(11) DEFAULT NULL,
  `rating` int(11) NOT NULL,
  `title` varchar(140) DEFAULT NULL,
  `body` text NOT NULL,
  `isVerifiedPurchase` tinyint(1) DEFAULT 1,
  `isApproved` tinyint(1) DEFAULT 0,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `permissions` longtext DEFAULT NULL CHECK (json_valid(`permissions`)),
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `name`, `permissions`, `createdAt`, `updatedAt`) VALUES
(1, 'ADMIN', '{\"all\":true}', '2026-11-14 12:20:41', '2026-11-14 12:20:41'),
(2, 'STAFF', '{\"customers\":true,\"orders\":true,\"products\":true}', '2026-11-14 12:20:41', '2026-11-14 12:20:41');

-- --------------------------------------------------------

--
-- Table structure for table `searchkeywords`
--

CREATE TABLE `searchkeywords` (
  `id` int(11) NOT NULL,
  `keyword` varchar(255) NOT NULL,
  `search_count` int(11) DEFAULT 0,
  `search_count_today` int(11) DEFAULT 0,
  `search_count_week` int(11) DEFAULT 0,
  `trending_score` float DEFAULT 0,
  `last_searched_at` datetime DEFAULT NULL,
  `category_id` int(11) DEFAULT NULL,
  `type` enum('product','category','brand') DEFAULT 'product',
  `is_trending` tinyint(1) DEFAULT 0,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `searchkeywords`
--

INSERT INTO `searchkeywords` (`id`, `keyword`, `search_count`, `search_count_today`, `search_count_week`, `trending_score`, `last_searched_at`, `category_id`, `type`, `is_trending`, `createdAt`, `updatedAt`) VALUES
(1, 'ANR Classic Unisex 5-Pocket Scrub Suit', 0, 0, 0, 0, '2026-11-14 12:21:15', 14, 'product', 0, '2026-11-14 12:21:15', '2026-11-14 12:21:15'),
(2, '5 Deep Utility Pockets', 0, 0, 0, 0, '2026-11-14 12:21:15', 14, 'product', 0, '2026-11-14 12:21:15', '2026-11-14 12:21:15'),
(3, 'Breathable & Sweat Absorbent', 0, 0, 0, 0, '2026-11-14 12:21:15', 14, 'product', 0, '2026-11-14 12:21:15', '2026-11-14 12:21:15'),
(4, 'Side Slit Movement', 0, 0, 0, 0, '2026-11-14 12:21:15', 14, 'product', 0, '2026-11-14 12:21:15', '2026-11-14 12:21:15'),
(5, 'Scrub Suits', 0, 0, 0, 0, '2026-11-14 12:21:15', 14, 'category', 0, '2026-11-14 12:21:15', '2026-11-14 12:21:15'),
(6, 'ANR Women\'s Tailored Contoured Scrub Suit', 0, 0, 0, 0, '2026-11-14 12:21:15', 14, 'product', 0, '2026-11-14 12:21:15', '2026-11-14 12:21:15'),
(7, 'Contoured Fit', 0, 0, 0, 0, '2026-11-14 12:21:15', 14, 'product', 0, '2026-11-14 12:21:15', '2026-11-14 12:21:15'),
(8, 'Hidden Zipper Security Pocket', 0, 0, 0, 0, '2026-11-14 12:21:16', 14, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(9, 'Soft On Skin', 0, 0, 0, 0, '2026-11-14 12:21:16', 14, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(10, 'ANR Men\'s Multi-Pocket Cargo Scrub Set', 0, 0, 0, 0, '2026-11-14 12:21:16', 14, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(11, '7 Reinforced Pockets', 0, 0, 0, 0, '2026-11-14 12:21:16', 14, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(12, 'Elasticated Drawstring Waist', 0, 0, 0, 0, '2026-11-14 12:21:16', 14, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(13, 'Autoclavable Weave', 0, 0, 0, 0, '2026-11-14 12:21:16', 14, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(14, 'ANR Operation Theatre (OT) Surgical Scrub Set', 0, 0, 0, 0, '2026-11-14 12:21:16', 14, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(15, 'Fade & Shrink Proof', 0, 0, 0, 0, '2026-11-14 12:21:16', 14, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(16, 'Anti-Glare OT Dye', 0, 0, 0, 0, '2026-11-14 12:21:16', 14, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(17, 'Autoclavable 60+ Cycles', 0, 0, 0, 0, '2026-11-14 12:21:16', 14, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(18, 'ANR Doctor\'s Full-Length Consultation Lab Coat', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(19, 'Notch Lapel Collar', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(20, 'Tablet & Stethoscope Pockets', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(21, 'Pre-Shrunk Cotton-Poly', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(22, 'Aprons & Lab Coats', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'category', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(23, 'ANR Medical Consultation Half-Sleeve Apron', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(24, 'Ergonomic Back Vent', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(25, 'Chest Pen Slot', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(26, 'Stain Release Nanotech', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(27, 'ANR Women\'s Fitted Slim-Cut Doctor Apron', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(28, 'Smooth Non-Yellowing Fabric', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'product', 0, '2026-11-14 12:21:16', '2026-11-14 12:21:16'),
(29, 'Concealed Placket Closure', 0, 0, 0, 0, '2026-11-14 12:21:16', 15, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(30, 'Deep Pen & Tablet Pockets', 0, 0, 0, 0, '2026-11-14 12:21:17', 15, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(31, 'ANR Men\'s Executive Heavy-Duty Lab Apron', 0, 0, 0, 0, '2026-11-14 12:21:17', 15, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(32, 'Chemical Splash Resistant', 0, 0, 0, 0, '2026-11-14 12:21:17', 15, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(33, 'Unbreakable Buttons', 0, 0, 0, 0, '2026-11-14 12:21:17', 15, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(34, 'Side Access Slits', 0, 0, 0, 0, '2026-11-14 12:21:17', 15, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(35, 'ANR Unisex Performance Long Sleeve Underscrub', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(36, 'Ultra-Breathable Micro-Knit', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(37, 'Thumb-Hole Cuffs', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(38, 'Flatlock Anti-Chafe Seams', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(39, 'Underscrubs', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'category', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(40, 'ANR Women\'s Cooling Moisture-Wicking Base Layer', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(41, 'Temperature Regulating', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(42, '4-Way Spandex Stretch', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(43, 'Soft Next to Skin', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(44, 'ANR Men\'s Athletic Fit Crew Underscrub Tee', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(45, 'Quick-Dry Poly-Spandex', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(46, 'Antimicrobial Treatment', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(47, 'Tagless Collar', 0, 0, 0, 0, '2026-11-14 12:21:17', 16, 'product', 0, '2026-11-14 12:21:17', '2026-11-14 12:21:17'),
(64, 'ANR Men\'s Classic 4-Pocket Scrub Suit', 0, 0, 0, 0, '2026-11-16 06:27:16', 14, 'product', 0, '2026-11-16 06:27:16', '2026-11-16 06:27:16'),
(65, '4 Deep Reinforced Utility Pockets', 0, 0, 0, 0, '2026-11-16 06:27:16', 14, 'product', 0, '2026-11-16 06:27:16', '2026-11-16 06:27:16'),
(66, '4-Way Mechanical Stretch Fabric', 0, 0, 0, 0, '2026-11-16 06:27:16', 14, 'product', 0, '2026-11-16 06:27:16', '2026-11-16 06:27:16'),
(67, 'Autoclavable 60+ Hospital Wash Cycles', 0, 0, 0, 0, '2026-11-16 06:27:16', 14, 'product', 0, '2026-11-16 06:27:16', '2026-11-16 06:27:16'),
(68, 'Side-Hem Vents for Easy Movement', 0, 0, 0, 0, '2026-11-16 06:27:16', 14, 'product', 0, '2026-11-16 06:27:16', '2026-11-16 06:27:16'),
(69, 'Scrub suits for Men & Women', 0, 0, 0, 0, '2026-11-16 06:27:16', 14, 'category', 0, '2026-11-16 06:27:16', '2026-11-16 06:27:16'),
(70, 'Princess-Seam Contoured Tailoring', 0, 0, 0, 0, '2026-11-16 06:27:16', 14, 'product', 0, '2026-11-16 06:27:16', '2026-11-16 06:27:16'),
(71, 'Silky Hypoallergenic Fabric Feel', 0, 0, 0, 0, '2026-11-16 06:27:16', 14, 'product', 0, '2026-11-16 06:27:16', '2026-11-16 06:27:16'),
(72, 'Fade & Shrink Resistant Weave', 0, 0, 0, 0, '2026-11-16 06:27:16', 14, 'product', 0, '2026-11-16 06:27:16', '2026-11-16 06:27:16'),
(73, 'ANR Multi-Pocket Tactical Cargo Scrub Set', 0, 0, 0, 0, '2026-11-16 06:27:17', 14, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(74, '7 Reinforced Tactical Pockets', 0, 0, 0, 0, '2026-11-16 06:27:17', 14, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(75, 'Knee Articulation Darts', 0, 0, 0, 0, '2026-11-16 06:27:17', 14, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(76, 'Heavy-Duty Elasticated Waist with Cord', 0, 0, 0, 0, '2026-11-16 06:27:17', 14, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(77, 'Liquid Repellent Finish', 0, 0, 0, 0, '2026-11-16 06:27:17', 14, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(78, 'Anti-Glare OT Green Dye', 0, 0, 0, 0, '2026-11-16 06:27:17', 14, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(79, 'Zero-Lint Surgical Grade Fabric', 0, 0, 0, 0, '2026-11-16 06:27:17', 14, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(80, 'High-Temp Autoclavable', 0, 0, 0, 0, '2026-11-16 06:27:17', 14, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(81, 'Fluid Splash Protection', 0, 0, 0, 0, '2026-11-16 06:27:17', 14, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(82, 'ANR Men\'s Full-Length Doctor Consultation Coat', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(83, 'Classic Notch Lapel Collar', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(84, 'Padded Tablet & Pen Pockets', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(85, 'Pants Pass-Through Side Slits', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(86, 'Non-Yellowing Bright White Twill', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(87, 'Aprons for Men & Women', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'category', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(88, 'Fitted Princess-Cut Silhouette', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(89, 'Concealed Front Placket Buttons', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(90, 'Nanotech Stain-Release Weave', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(91, 'Pre-Shrunk Cotton-Rich Twill', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(92, 'Hygiene-First Half-Sleeve Design', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(93, 'Dual Chest Pen & Light Pockets', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(94, 'Back Movement Action Pleat', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(95, 'Bleach-Safe Industrial Wash Proof', 0, 0, 0, 0, '2026-11-16 06:27:17', 15, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(96, 'Thumbhole Cuff Sleeve Anchors', 0, 0, 0, 0, '2026-11-16 06:27:17', 16, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(97, 'Silky Micro-Knit Modal Spandex', 0, 0, 0, 0, '2026-11-16 06:27:17', 16, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(98, 'Chafe-Free Flatlock Seams', 0, 0, 0, 0, '2026-11-16 06:27:17', 16, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(99, 'Odor-Resistant Silver-Ion Tech', 0, 0, 0, 0, '2026-11-16 06:27:17', 16, 'product', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(100, 'Underscrubs for Men & Women', 0, 0, 0, 0, '2026-11-16 06:27:17', 16, 'category', 0, '2026-11-16 06:27:17', '2026-11-16 06:27:17'),
(101, 'Active Moisture-Wicking Zones', 0, 0, 0, 0, '2026-11-16 06:27:18', 16, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(102, 'Featherlight 4-Way Stretch', 0, 0, 0, 0, '2026-11-16 06:27:18', 16, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(103, 'Feminine Crew-Neck Cut', 0, 0, 0, 0, '2026-11-16 06:27:18', 16, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(104, 'Tagless Comfort Collar', 0, 0, 0, 0, '2026-11-16 06:27:18', 16, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(105, 'Technical Cooling Micro-Mesh', 0, 0, 0, 0, '2026-11-16 06:27:18', 16, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(106, 'Tuck-Stay Athletic Hem', 0, 0, 0, 0, '2026-11-16 06:27:18', 16, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(107, 'Antibacterial Silver-Ion Weave', 0, 0, 0, 0, '2026-11-16 06:27:18', 16, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(108, 'High-Stretch Comfort', 0, 0, 0, 0, '2026-11-16 06:27:18', 16, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(109, 'ANR Hospital Inpatient Tie-Back Patient Gown', 0, 0, 0, 0, '2026-11-16 06:27:18', 18, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(110, 'Full Modesty Overlap Back', 0, 0, 0, 0, '2026-11-16 06:27:18', 18, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(111, 'Heavy-Duty Herringbone Twill Ties', 0, 0, 0, 0, '2026-11-16 06:27:18', 18, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(112, '100% Hypoallergenic Soft Cotton', 0, 0, 0, 0, '2026-11-16 06:27:18', 18, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(113, 'Autoclavable 60+ Hospital Washes', 0, 0, 0, 0, '2026-11-16 06:27:18', 18, 'product', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(114, 'Patient Gown', 0, 0, 0, 0, '2026-11-16 06:27:18', 18, 'category', 0, '2026-11-16 06:27:18', '2026-11-16 06:27:18'),
(115, 'ANR Operation Theatre Surgical Patient Gown', 0, 0, 0, 0, '2026-11-16 06:27:19', 18, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(116, 'Fluid Barrier Chest & Abdomen Panel', 0, 0, 0, 0, '2026-11-16 06:27:19', 18, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(117, 'Raglan Cut for Quick IV Access', 0, 0, 0, 0, '2026-11-16 06:27:19', 18, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(118, 'Color-Fast Non-Glare OT Green', 0, 0, 0, 0, '2026-11-16 06:27:19', 18, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(119, 'Pre-Sterilization Autoclave Ready', 0, 0, 0, 0, '2026-11-16 06:27:19', 18, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(120, 'ANR Maternity & Nursing Patient Gown', 0, 0, 0, 0, '2026-11-16 06:27:19', 18, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(121, 'Dual Shoulder Snaps for Nursing Access', 0, 0, 0, 0, '2026-11-16 06:27:19', 18, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(122, 'Epidural & Fetal Monitor Accessible Back', 0, 0, 0, 0, '2026-11-16 06:27:19', 18, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(123, 'Ultra-Soft 100% Combed Cotton', 0, 0, 0, 0, '2026-11-16 06:27:19', 18, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(124, 'Safe AZO-Free Non-Toxic Dyes', 0, 0, 0, 0, '2026-11-16 06:27:19', 18, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(125, 'ANR Two-Piece Patient Pant & Shirt Set (Hospital Ward)', 0, 0, 0, 0, '2026-11-16 06:27:19', 19, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(126, 'Easy-Snap / Button Front Shirt', 0, 0, 0, 0, '2026-11-16 06:27:19', 19, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(127, 'Elastic & Drawstring Trousers', 0, 0, 0, 0, '2026-11-16 06:27:19', 19, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(128, 'Breathable Long-Wear Hospital Cotton', 0, 0, 0, 0, '2026-11-16 06:27:19', 19, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(129, 'Generous Inpatient Dignity Fit', 0, 0, 0, 0, '2026-11-16 06:27:19', 19, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(130, 'Patient Pant & Shirt', 0, 0, 0, 0, '2026-11-16 06:27:19', 19, 'category', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(131, 'ANR Dignity Striped Inpatient Ward Uniform Set', 0, 0, 0, 0, '2026-11-16 06:27:19', 19, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(132, 'Dignified Hospital Pin-Stripe Pattern', 0, 0, 0, 0, '2026-11-16 06:27:19', 19, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(133, 'Reinforced Pocket & Crotch Bartacks', 0, 0, 0, 0, '2026-11-16 06:27:19', 19, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(134, 'Wide Ankle Cut for Splints & Casts', 0, 0, 0, 0, '2026-11-16 06:27:19', 19, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(135, 'Pre-Shrunk Colorfast Cotton-Poly', 0, 0, 0, 0, '2026-11-16 06:27:19', 19, 'product', 0, '2026-11-16 06:27:19', '2026-11-16 06:27:19'),
(136, 'Contoured Princess Seams', 0, 0, 0, 0, '2026-11-16 06:35:16', 14, 'product', 0, '2026-11-16 06:35:16', '2026-11-16 06:35:16'),
(137, 'Fade & Shrink Resistant', 0, 0, 0, 0, '2026-11-16 06:35:16', 14, 'product', 0, '2026-11-16 06:35:16', '2026-11-16 06:35:16'),
(138, 'High-Mobility Gusset', 0, 0, 0, 0, '2026-11-16 06:35:17', 14, 'product', 0, '2026-11-16 06:35:17', '2026-11-16 06:35:17'),
(139, 'Bleach-Safe Weave', 0, 0, 0, 0, '2026-11-16 06:35:19', 15, 'product', 0, '2026-11-16 06:35:19', '2026-11-16 06:35:19'),
(140, 'Tailored Silhouette', 0, 0, 0, 0, '2026-11-16 06:35:19', 15, 'product', 0, '2026-11-16 06:35:19', '2026-11-16 06:35:19'),
(141, 'Reinforced Pocket Corners', 0, 0, 0, 0, '2026-11-16 06:35:19', 15, 'product', 0, '2026-11-16 06:35:19', '2026-11-16 06:35:19'),
(142, 'Odor Control', 0, 0, 0, 0, '2026-11-16 06:35:19', 16, 'product', 0, '2026-11-16 06:35:19', '2026-11-16 06:35:19'),
(143, 'Active Cooling Mesh', 0, 0, 0, 0, '2026-11-16 06:35:20', 16, 'product', 0, '2026-11-16 06:35:20', '2026-11-16 06:35:20'),
(144, 'Tuck-Stay Hem', 0, 0, 0, 0, '2026-11-16 06:35:20', 16, 'product', 0, '2026-11-16 06:35:20', '2026-11-16 06:35:20'),
(145, 'Full Overlap Modesty Back', 0, 0, 0, 0, '2026-11-16 06:35:21', 18, 'product', 0, '2026-11-16 06:35:21', '2026-11-16 06:35:21'),
(146, 'Heavy-Duty Cotton Twill Ties', 0, 0, 0, 0, '2026-11-16 06:35:21', 18, 'product', 0, '2026-11-16 06:35:21', '2026-11-16 06:35:21'),
(147, 'Soft Hypoallergenic Fabric', 0, 0, 0, 0, '2026-11-16 06:35:21', 18, 'product', 0, '2026-11-16 06:35:21', '2026-11-16 06:35:21'),
(148, 'Autoclavable 60+ Washes', 0, 0, 0, 0, '2026-11-16 06:35:21', 18, 'product', 0, '2026-11-16 06:35:21', '2026-11-16 06:35:21'),
(149, 'Fluid Repellent Finish', 0, 0, 0, 0, '2026-11-16 06:35:21', 18, 'product', 0, '2026-11-16 06:35:21', '2026-11-16 06:35:21'),
(150, 'Raglan Sleeves For IV Access', 0, 0, 0, 0, '2026-11-16 06:35:21', 18, 'product', 0, '2026-11-16 06:35:21', '2026-11-16 06:35:21'),
(151, 'Colorfast OT Green', 0, 0, 0, 0, '2026-11-16 06:35:21', 18, 'product', 0, '2026-11-16 06:35:21', '2026-11-16 06:35:21'),
(152, 'Front Shoulder Snaps for Nursing', 0, 0, 0, 0, '2026-11-16 06:35:21', 18, 'product', 0, '2026-11-16 06:35:21', '2026-11-16 06:35:21'),
(153, '100% Breathable Combed Cotton', 0, 0, 0, 0, '2026-11-16 06:35:21', 18, 'product', 0, '2026-11-16 06:35:22', '2026-11-16 06:35:22'),
(154, 'Non-Toxic Skin-Safe Dyes', 0, 0, 0, 0, '2026-11-16 06:35:22', 18, 'product', 0, '2026-11-16 06:35:22', '2026-11-16 06:35:22'),
(155, 'Fetal Monitor Access', 0, 0, 0, 0, '2026-11-16 06:35:22', 18, 'product', 0, '2026-11-16 06:35:22', '2026-11-16 06:35:22'),
(156, 'Front Button / Snap Closure Shirt', 0, 0, 0, 0, '2026-11-16 06:35:22', 19, 'product', 0, '2026-11-16 06:35:22', '2026-11-16 06:35:22'),
(157, 'Elastic Drawstring Pant', 0, 0, 0, 0, '2026-11-16 06:35:22', 19, 'product', 0, '2026-11-16 06:35:22', '2026-11-16 06:35:22'),
(158, 'Breathable Long-Wear Cotton', 0, 0, 0, 0, '2026-11-16 06:35:22', 19, 'product', 0, '2026-11-16 06:35:22', '2026-11-16 06:35:22'),
(159, 'Generous Inpatient Fit', 0, 0, 0, 0, '2026-11-16 06:35:22', 19, 'product', 0, '2026-11-16 06:35:22', '2026-11-16 06:35:22'),
(160, 'Scrub suits for Women', 0, 0, 0, 0, '2026-11-18 09:55:45', 15, 'category', 0, '2026-11-18 09:55:45', '2026-11-18 09:55:45'),
(161, 'ANR Men\'s Consultation Half-Sleeve Apron', 0, 0, 0, 0, '2026-11-18 09:57:16', 14, 'product', 0, '2026-11-18 09:57:16', '2026-11-18 09:57:16'),
(162, 'Scrub suits for Men', 0, 0, 0, 0, '2026-11-18 09:57:17', 14, 'category', 0, '2026-11-18 09:57:17', '2026-11-18 09:57:17'),
(120006, 'ANR Deluxe Overlap Dignity Patient Gown', 0, 0, 0, 0, '2026-11-18 10:38:10', 18, 'product', 0, '2026-11-18 10:38:10', '2026-11-18 10:38:10'),
(120007, 'ANR men\'s Recovery dress set', 0, 0, 0, 0, '2026-11-18 10:41:10', 19, 'product', 0, '2026-11-18 10:41:10', '2026-11-18 10:41:10'),
(150001, 'Aprons', 0, 0, 0, 0, '2026-11-19 10:15:49', 20, 'category', 0, '2026-11-19 10:15:49', '2026-11-19 10:15:49'),
(150002, 'Scrub Caps (Unisex)', 0, 0, 0, 0, '2026-11-19 10:33:18', 21, 'product', 0, '2026-11-19 10:33:18', '2026-11-19 10:33:18'),
(150003, 'Scrub caps', 0, 0, 0, 0, '2026-11-19 10:33:18', 21, 'category', 0, '2026-11-19 10:33:18', '2026-11-19 10:33:18'),
(180001, 'ANR Two-Piece Patient Pant & Shirt Set', 0, 0, 0, 0, '2026-11-20 07:39:19', 19, 'product', 0, '2026-11-20 07:39:19', '2026-11-20 07:39:19');

-- --------------------------------------------------------

--
-- Table structure for table `sitesettings`
--

CREATE TABLE `sitesettings` (
  `key` varchar(255) NOT NULL,
  `value` text NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `sitesettings`
--

INSERT INTO `sitesettings` (`key`, `value`, `createdAt`, `updatedAt`) VALUES
('about', '{\"hero\":{\"eyebrow\":\"About ANR Hospital Garments\",\"title\":\"Scrubs, lab coats and patient wear, made in Bengaluru for India\'s hospitals\",\"text\":\"We cut, stitch and embroider medical apparel ourselves and sell it directly to doctors, nurses, clinics and hospital purchase teams. Nothing sits between the sewing floor and your ward.\",\"imageUrl\":\"\",\"tags\":[{\"kicker\":\"We are\",\"title\":\"Manufacturers\",\"foot\":\"Cut, stitched and embroidered in-house\"},{\"kicker\":\"We supply\",\"title\":\"Hospitals and clinics\",\"foot\":\"One set or a full department\"},{\"kicker\":\"Based in\",\"title\":\"Bengaluru\",\"foot\":\"Dispatch across India\"}]},\"who\":{\"eyebrow\":\"Who we are\",\"title\":\"A garment maker that only does healthcare\",\"text\":\"ANR Hospital Garments makes Six things: scrub suits, doctor aprons and lab coats, underscrubs, patient gowns, scrub caps and patient pant and shirt sets. Each pattern is drafted for how clinical staff move through a shift: reaching, bending, lifting and standing through long rounds.\\n\\nBecause we manufacture ourselves, sizing changes, colour matching for a department, and name or logo embroidery are all handled in the same place the garment is made.\",\"imageUrl\":\"\",\"whatWeMakeTitle\":\"What we make\",\"whatWeMakeItems\":[{\"name\":\"Scrub Suits\",\"href\":\"/products?category=scrub-suits\"},{\"name\":\"Lab Coats & Aprons\",\"href\":\"/products?category=lab-coats\"},{\"name\":\"Underscrubs\",\"href\":\"/products?category=underscrubs\"},{\"name\":\"Patient Gowns\",\"href\":\"/products?category=patient-gowns\"},{\"name\":\"Patient Wear Sets\",\"href\":\"/products?category=patient-wear\"},{\"name\":\"Scrub Caps\",\"href\":\"/products\"}],\"pillars\":[{\"title\":\"Quality\",\"sub\":\"Premium Fabric & Finish\",\"icon\":\"shield\"},{\"title\":\"Craftsmanship\",\"sub\":\"Precision in Every Stitch\",\"icon\":\"scissors\"},{\"title\":\"Reliability\",\"sub\":\"On-Time & Consistent Supply\",\"icon\":\"truck\"},{\"title\":\"Healthcare Focus\",\"sub\":\"Designed for Better Care\",\"icon\":\"heart\"}]},\"fabrics\":{\"eyebrow\":\"Fabric\",\"title\":\"Fabric chosen for hospital laundry, not just the first wear\",\"text\":\"Scrubs use breathable poly-viscose and cotton-rich twill at 180 to 210 GSM. Lab coats use a heavier 220+ GSM suiting that keeps its shape. Both are pre-shrunk and colourfast, so they hold up to repeated hot washes.\",\"list\":[\"Poly-viscose twill\",\"Cotton-rich twill\",\"4-way stretch blends\",\"220+ GSM coat suiting\",\"Soft cotton patient wear\"]},\"mission\":\"To make hospital clothing that **protects dignity**, **survives hard laundering** and stays **comfortable for a full shift**, at a price a small clinic can also afford.\",\"missionTitle\":\"Our mission\",\"valuesTitle\":\"What we stand for\",\"values\":[\"Comfort through long shifts\",\"Durable stitching\",\"Consistent sizing\",\"Honest pricing\",\"Patient dignity\",\"On-time dispatch\"],\"missionImages\":{\"main\":\"\",\"accent\":\"\"},\"contact\":{\"eyebrow\":\"Bulk and individual orders\",\"title\":\"Talk to the people who make it\",\"text\":\"Tell us what your team wears, how many sets you need, and whether you want names or a hospital logo embroidered. We reply with sizes, pricing and a dispatch date.\",\"button\":\"Contact us\",\"to\":\"/contact\"},\"office\":{\"label\":\"Manufacturing & office\",\"address\":[\"No. 1205, 12th Cross, 2nd Phase, 1st Stage,\",\"Banashankari, Girinagar, Bengaluru 560085\"],\"phone\":\"9986044574\",\"email\":\"anr20072010@gmail.com\",\"mapsUrl\":\"https://www.google.com/maps/search/?api=1&query=No+1205+12th+Cross+2nd+Phase+1st+Stage+Banashankari+Girinagar+Bengaluru+560085\"}}', '2026-11-16 06:50:22', '2026-12-09 10:34:38'),
('embroidery', '{\"enabled\":true,\"namePrice\":150,\"logoPrice\":250,\"maxNameLength\":22,\"maxDeptLength\":22,\"allowLogoUpload\":true}', '2026-11-16 06:50:38', '2026-12-07 11:13:21'),
('fabric_features', '{\"eyebrow\":\"Clinical Textile Engineering\",\"title\":\"Engineered for 14-Hour Hospital Shifts\",\"subtitle\":\"Every ANR uniform is milled from medical-grade poly-viscose and breathable cotton blends tested for hospital laundering.\",\"features\":[{\"title\":\"Fluid-Repellent Barrier\",\"badge\":\"Hydro-Shield\",\"description\":\"DWR-treated weave resists blood, saline, and clinical fluid splashes while staying soft on skin.\",\"metric\":\"Antimicrobial Finish\"},{\"title\":\"4-Way Comfort Stretch\",\"badge\":\"FlexWeave\",\"description\":\"Ergonomic bi-directional stretch engineered for unrestricted movement in OT and ICU wards.\",\"metric\":\"210 GSM Twill\"},{\"title\":\"Autoclave & High-Temp Wash\",\"badge\":\"ColorLock\",\"description\":\"Vat-dyed fibers retain color fastness and seam strength through repeated 60°C+ industrial sanitizing.\",\"metric\":\"100+ Wash Cycles\"},{\"title\":\"Triple-Stitched Stress Points\",\"badge\":\"ProSeam\",\"description\":\"Reinforced pocket bar-tacks and double-needle seams carry clinical tools without tearing.\",\"metric\":\"Factory QC Certified\"}]}', '2026-12-07 09:32:46', '2026-12-07 09:32:46'),
('institutions', '{\"eyebrow\":\"Who We Supply\",\"items\":[{\"title\":\"Multi-Specialty Hospitals\",\"sub\":\"Surgical & ICU Scrubs\",\"icon\":\"hospital\"},{\"title\":\"Medical Colleges & Teaching Hospitals\",\"sub\":\"Resident Doctor Aprons\",\"icon\":\"college\"},{\"title\":\"Diagnostic & Pathology Labs\",\"sub\":\"Lab Coats & Underscrubs\",\"icon\":\"lab\"},{\"title\":\"Specialty Clinics\",\"sub\":\"Custom Embroidered Sets\",\"icon\":\"clinic\"}]}', '2026-12-09 11:27:40', '2026-12-09 11:27:40'),
('payment', '{\"enableCod\":false,\"enableOnline\":true,\"razorpayKeyId\":\"rzp_test_TBPx9EL1T1aqhC\",\"codMinimumOrder\":0,\"codMaximumOrder\":50000}', '2026-12-07 12:16:56', '2026-12-07 12:16:56'),
('policy_privacy', '{\"title\":\"Privacy Policy\",\"effectiveLine\":\"ANR Hospital Garments • Healthcare Confidentiality Standards\",\"content\":\"<h2>Information We Collect</h2>\\n<p>We collect information necessary to process your healthcare apparel orders, customize doctor name embroidery, deliver to clinical facilities, and issue commercial GST tax invoices:</p>\\n<ul>\\n  <li><strong>Identity Information:</strong> Doctor / Purchaser Name, Hospital / Clinic Name, Designation.</li>\\n  <li><strong>Contact Details:</strong> Phone number, email address, clinical shipping and billing addresses.</li>\\n  <li><strong>Tax Information:</strong> Hospital Legal Entity Name and 15-digit GSTIN (where provided).</li>\\n  <li><strong>Customization Content:</strong> Doctor embroidery names, department lines, and uploaded hospital crest vector files.</li>\\n</ul>\\n\\n<h2>How We Use Your Data</h2>\\n<p>Your information is used solely for order production, precision embroidery, freight logistics coordination, GST invoice generation, and customer service communication. <strong>We strictly do not sell, rent, or trade healthcare professional contact details or hospital institutional procurement data to any third party.</strong></p>\\n\\n<h2>Payment Information Security</h2>\\n<p>All online payments are securely processed through Razorpay via 256-bit SSL encryption adhering to PCI-DSS Level 1 compliance. ANR Hospital Garments never captures, stores, or processes complete credit card numbers, CVV, or banking passwords on our local servers.</p>\\n\\n<h2>Contacting Our Data Grievance Desk</h2>\\n<p>For data access requests, address updates, or privacy concerns, please reach out to our Bangalore administration desk via our Contact Us page or email us directly.</p>\"}', '2026-12-07 10:37:19', '2026-12-07 10:37:19'),
('policy_refund', '{\"title\":\"Cancellation & Refund Policy\",\"effectiveLine\":\"Strict Hospital Sanitary Compliance • Non-Returnable Healthcare Apparel\",\"content\":\"<h2>Hospital Sanitary Exclusion: No Returns &amp; No Exchanges</h2>\\n<p>In strict adherence to medical safety, clinical infection control, and biomedical sterilization guidelines, all medical apparel products (scrub suits, doctor lab coats, patient wear, and OT linens) are <strong>non-returnable and non-exchangeable</strong> once dispatched and delivered. We do not restock or resell apparel that has left our sterile Bangalore fulfillment center.</p>\\n\\n<h2>Order Cancellation (Pre-Shipment Only)</h2>\\n<p>Customers and healthcare institutions may cancel an order strictly before the consignment has been dispatched or handed over to our logistics partners:</p>\\n<ul>\\n  <li><strong>Plain / Off-the-Shelf Apparel:</strong> Cancellations are eligible anytime prior to the order status transitioning to <em>SHIPPED</em> in the customer tracking portal.</li>\\n  <li><strong>Personalized Embroidery Orders:</strong> Once computerized Tajima embroidery digitization and custom name tag stitching has commenced on a garment, that specific garment becomes non-cancellable.</li>\\n</ul>\\n\\n<h2>How to Request a Pre-Shipment Cancellation</h2>\\n<ul>\\n  <li><strong>Customer Portal:</strong> Navigate to My Account → Orders and click <em>Request Cancellation</em>.</li>\\n  <li><strong>Direct Telephone Desk:</strong> Call our dispatch coordinators with your Order ID.</li>\\n  <li><strong>Customer Support Form:</strong> Submit your Order ID via the Contact Us page.</li>\\n</ul>\\n\\n<h2>Refund Calculation &amp; Settlement Timeline</h2>\\n<ul>\\n  <li><strong>Prepaid (Razorpay / UPI / Cards) — 5 to 7 Business Days:</strong> 100% of the eligible order amount is credited back to the original source account per standard RBI payment gateway settlement norms.</li>\\n  <li><strong>Cash on Delivery (COD) — Zero Outstanding Dues:</strong> Because no advance transaction was collected, the order is simply marked as cancelled in the system with zero balance owed.</li>\\n</ul>\\n\\n<h2>Transit Damage &amp; Manufacturing Defect Guarantee</h2>\\n<p>While returns and exchanges are excluded, ANR Hospital Garments maintains a 100% factory guarantee against transit damage or stitching flaws. If an item arrives damaged or with incorrect customization from our side, please notify us <strong>within 48 hours of delivery</strong> with unboxing photos or videos at <a href=\\\"mailto:contact@anrhospitalgarments.com\\\">contact@anrhospitalgarments.com</a>. Upon verification, a fresh replacement garment will be produced and dispatched express at zero additional cost.</p>\"}', '2026-12-07 10:37:19', '2026-12-07 10:37:19'),
('policy_shipping', '{\"title\":\"Shipping & Delivery Policy\",\"effectiveLine\":\"Effective Date: January 1, 2026 • ANR Hospital Garments Bangalore Hub\",\"content\":\"<h2>Dispatch Origin &amp; Facility</h2>\\n<p>All medical apparel products ordered through our platform are manufactured, sterilized, packed, and dispatched directly from our central manufacturing facility located at <strong>Banashankari, Bengaluru, Karnataka 560070, India</strong>.</p>\\n\\n<h2>Processing &amp; Dispatch Timelines</h2>\\n<ul>\\n  <li><strong>Non-Customized Plain Apparel (24 to 48 Hours):</strong> Standard scrub suits, lab coats, and patient wear in stock are dispatched within 1–2 business days.</li>\\n  <li><strong>Custom Embroidery Garments (3 to 5 Business Days):</strong> Requires computerized Tajima machine digitization, custom stitching (doctor name or hospital crest), and sterile QA before dispatch.</li>\\n</ul>\\n\\n<h2>Domestic Courier Partners &amp; Tracking</h2>\\n<p>We partner with India\'s leading surface and air cargo providers including <strong>Blue Dart Express</strong>, <strong>DTDC</strong>, and <strong>Delhivery</strong>. Once your consignment is booked, an automated SMS and WhatsApp update containing your courier airway bill (AWB) number and live tracking link will be provided.</p>\\n\\n<h2>Shipping Charges</h2>\\n<ul>\\n  <li><strong>Retail &amp; Clinic Orders:</strong> Standard Pan-India delivery carries a flat ₹99 shipping charge per order, shown clearly in your cart before you pay.</li>\\n  <li><strong>Institutional Freight:</strong> Bulk orders above 100 units enjoy direct factory road logistics coordination arranged by our dispatch managers.</li>\\n</ul>\\n\\n<h2>Undelivered or Returned Shipments</h2>\\n<p>If a parcel cannot be delivered due to incorrect delivery address or recipient unavailability after 3 delivery attempts, the package will return to our Bangalore facility. Reshipment will be arranged upon confirmation of revised clinical contact details.</p>\"}', '2026-12-07 10:37:19', '2026-12-07 12:26:10'),
('policy_terms', '{\"title\":\"Terms & Conditions\",\"effectiveLine\":\"Last Updated: January 1, 2026 • ANR Hospital Garments Bangalore\",\"content\":\"<h2>Acceptance of Terms</h2>\\n<p>By accessing, browsing, or purchasing medical apparel from ANR Hospital Garments through our digital platform or institutional sales desks, you agree to be bound by these Terms and Conditions and all associated policies including our Cancellation &amp; Refund Policy.</p>\\n\\n<h2>Medical Uniform Specifications &amp; Customization</h2>\\n<p>Our garments are engineered for healthcare personnel. When uploading hospital crest logos or doctor names for computerized embroidery, the customer warrants that they possess lawful authorization to use said trademarks and names. ANR Hospital Garments disclaims liability for unauthorized crest reproductions supplied by purchasers.</p>\\n\\n<h2>Pricing, Commercial Invoicing &amp; Taxes</h2>\\n<p>All retail consumer prices listed are in Indian National Rupees (INR) and include applicable Goods and Services Tax (GST). For institutional hospital orders, official GST commercial tax invoices indicating HSN/SAC codes and eligible Input Tax Credit (ITC) will be issued upon provision of a verified 15-digit GSTIN.</p>\\n\\n<h2>Sanitary Exclusion of Returns</h2>\\n<p>In compliance with medical sanitary regulations, all hospital garments are non-returnable and non-exchangeable once dispatched from our Bangalore manufacturing facility. Cancellations are permitted strictly prior to courier dispatch.</p>\\n\\n<h2>Governing Law &amp; Jurisdiction</h2>\\n<p>These terms shall be governed by and construed in accordance with the laws of the Republic of India. Any disputes arising out of or in connection with transactions on this platform shall be subject to the exclusive jurisdiction of the competent courts in Bangalore, Karnataka.</p>\"}', '2026-12-07 10:37:19', '2026-12-07 10:37:19'),
('social_links', '{\"links\":[{\"id\":\"instagram\",\"label\":\"Instagram\",\"type\":\"link\",\"url\":\"https://www.instagram.com/\",\"whatsappNumber\":\"\",\"iconType\":\"preset\",\"iconKey\":\"instagram\",\"iconUrl\":\"\",\"enabled\":false},{\"id\":\"facebook\",\"label\":\"Facebook\",\"type\":\"link\",\"url\":\"https://www.facebook.com/\",\"whatsappNumber\":\"\",\"iconType\":\"preset\",\"iconKey\":\"facebook\",\"iconUrl\":\"\",\"enabled\":false},{\"id\":\"youtube\",\"label\":\"YouTube\",\"type\":\"link\",\"url\":\"https://www.youtube.com/\",\"whatsappNumber\":\"\",\"iconType\":\"preset\",\"iconKey\":\"youtube\",\"iconUrl\":\"\",\"enabled\":false},{\"id\":\"whatsapp\",\"label\":\"WhatsApp\",\"type\":\"whatsapp\",\"url\":\"https://wa.me/919986044574\",\"whatsappNumber\":\"9986044574\",\"iconType\":\"preset\",\"iconKey\":\"whatsapp\",\"iconUrl\":\"\",\"enabled\":true}]}', '2026-12-08 11:29:37', '2026-12-08 11:34:09');

-- --------------------------------------------------------

--
-- Table structure for table `subcategories`
--

CREATE TABLE `subcategories` (
  `id` int(11) NOT NULL,
  `categoryId` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(500) DEFAULT NULL,
  `sortOrder` int(11) DEFAULT 0,
  `isActive` tinyint(1) DEFAULT 1,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `subcategories`
--

INSERT INTO `subcategories` (`id`, `categoryId`, `name`, `slug`, `description`, `image`, `sortOrder`, `isActive`, `createdAt`, `updatedAt`) VALUES
(1, 14, 'Classic Scrub Suits', 'classic-scrub-suits-unisex', 'Autoclavable medical-grade classic scrub suits for everyday shifts.', '/uploads/subcategories/6952153b-f080-40ba-864b-1cba186a1175.jpg', 1, 1, '2026-11-14 12:21:13', '2026-11-17 12:54:16'),
(2, 15, 'Women Tailored Scrub Suits', 'womens-tailored-scrub-suits', 'Contoured princess-cut medical scrub suits tailored specifically for women.', '/uploads/products/anr-p64-womens-scrub-main.jpg', 2, 1, '2026-11-14 12:21:13', '2026-11-19 10:04:14'),
(3, 14, 'Men\'s Cargo Scrub Suits', 'mens-multi-pocket-cargo-scrubs', 'Tactical cargo scrub suits with reinforced utility pockets for high mobility.', '/uploads/products/anr-p65-cargo-scrub-main.jpg', 3, 1, '2026-11-14 12:21:13', '2026-11-16 06:35:17'),
(5, 20, 'Doctor Full-Length Lab Coats', 'doctor-full-length-lab-coats', 'Senior consultant full-length consultation lab coats with structured notch lapels.', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906499/anr_garments/products/anr-p67-lab-coat-main.jpg', 1, 1, '2026-11-14 12:21:13', '2026-11-19 10:13:50'),
(6, 20, 'Consultation Half-Sleeve Aprons', 'consultation-half-sleeve-aprons', 'Ergonomic half-sleeve clinical examination coats with rear movement vents.', '/uploads/products/anr-p68-half-sleeve-apron-main.jpg', 2, 1, '2026-11-14 12:21:13', '2026-11-19 10:13:37'),
(7, 20, 'Women\'s Fitted Doctor Aprons', 'womens-fitted-doctor-aprons', 'Tailored slim-cut doctor aprons with waist-defining contouring.', '/uploads/products/anr-p69-womens-doctor-apron-main.jpg', 3, 0, '2026-11-14 12:21:13', '2026-11-19 10:24:14'),
(8, 20, 'Executive Lab & Tech Aprons', 'executive-lab-tech-aprons', 'Heavy-duty lab coats designed for diagnostic labs and pathology.', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906499/anr_garments/products/anr-p67-lab-coat-main.jpg', 4, 1, '2026-11-14 12:21:13', '2026-11-19 10:13:28'),
(10, 16, 'Women\'s Cooling Moisture-Wicking', 'womens-cooling-moisture-wicking', 'Ultra-soft 4-way stretch poly-spandex underscrubs with active evaporative cooling.', '/uploads/products/anr-p72-womens-underscrub-main.jpg', 2, 1, '2026-11-14 12:21:13', '2026-11-16 06:35:20'),
(11, 16, 'Men\'s Athletic Fit Crew Underscrubs', 'mens-athletic-fit-crew-underscrubs', 'Athletic crewneck compression-fit underscrubs with silver-ion yarn.', '/uploads/products/anr-p73-mens-crew-underscrub-main.jpg', 3, 1, '2026-11-14 12:21:13', '2026-11-16 06:35:20'),
(12, 18, 'Hospital Patient Gowns (Tie-Back)', 'hospital-patient-gowns-tie-back', 'Hygienic tie-back hospital inpatient gowns with generous overlap modesty back.', '/uploads/subcategories/8b009e13-6b70-4fca-851a-d7c007ecc4e4.jpg', 1, 1, '2026-11-14 12:21:13', '2026-11-16 07:16:36'),
(13, 19, 'Two-Piece Patient Pant & Shirt Sets', 'two-piece-patient-pant-shirt-sets', 'Two-piece dignified ward patient uniform featuring easy-snap front shirt and elasticated trousers.', '/uploads/subcategories/61b1733a-237f-46b1-bbd5-1d75e0676697.jpg', 1, 1, '2026-11-14 12:21:13', '2026-11-16 07:16:49'),
(14, 18, 'OT & Maternity Patient Gowns', 'ot-maternity-patient-gowns', 'Maternity and pediatric patient gowns featuring front shoulder snap closures.', '/uploads/products/anr-p77-maternity-gown-main.jpg', 3, 1, '2026-11-14 12:21:13', '2026-11-16 06:35:21'),
(15, 18, 'OT Surgical Patient Gowns', 'autoclavable-ot-green-drapes', 'Fluid-barrier surgical patient gowns ready for pre-sterilization.', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906519/anr_garments/products/anr-p76-ot-patient-gown-main.jpg', 2, 1, '2026-11-14 12:21:13', '2026-11-16 06:35:21'),
(17, 18, 'Patient Privacy Curtains', 'patient-privacy-curtains', 'Patient Privacy Curtains', 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=400&q=80', 3, 0, '2026-11-14 12:21:13', '2026-11-16 06:35:16'),
(18, 19, 'Inpatient Striped Patient Uniforms', 'inpatient-striped-patient-uniforms', 'Classic pin-striped patient uniform sets for hospital ward dignity.', 'https://res.cloudinary.com/dsmeesnx9/image/upload/v1794906536/anr_garments/products/anr-patient-pant-shirt-striped.png', 2, 0, '2026-11-16 06:27:16', '2026-11-16 06:35:16');

-- --------------------------------------------------------

--
-- Table structure for table `supporttickets`
--

CREATE TABLE `supporttickets` (
  `id` int(11) NOT NULL,
  `customerId` int(11) NOT NULL,
  `orderId` int(11) DEFAULT NULL,
  `subject` varchar(200) NOT NULL,
  `description` text NOT NULL,
  `status` enum('OPEN','IN_PROGRESS','RESOLVED','CLOSED') DEFAULT 'OPEN',
  `priority` enum('LOW','MEDIUM','HIGH','URGENT') DEFAULT 'MEDIUM',
  `category` varchar(80) DEFAULT NULL,
  `messages` longtext DEFAULT NULL CHECK (json_valid(`messages`)),
  `assignedTo` int(11) DEFAULT NULL,
  `resolvedAt` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- --------------------------------------------------------

--
-- Table structure for table `trendingcaches`
--

CREATE TABLE `trendingcaches` (
  `id` int(11) NOT NULL,
  `data` longtext NOT NULL CHECK (json_valid(`data`)),
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- --------------------------------------------------------

--
-- Table structure for table `wishlists`
--

CREATE TABLE `wishlists` (
  `id` int(11) NOT NULL,
  `customerId` int(11) NOT NULL,
  `productId` int(11) NOT NULL,
  `variantId` int(11) DEFAULT NULL,
  `selectedVariant` longtext DEFAULT NULL CHECK (json_valid(`selectedVariant`)),
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `adminusers`
--
ALTER TABLE `adminusers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `fk_1` (`roleId`);

--
-- Indexes for table `banners`
--
ALTER TABLE `banners`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `cartitems`
--
ALTER TABLE `cartitems`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_1` (`cartId`),
  ADD KEY `fk_2` (`productId`),
  ADD KEY `fk_3` (`variantId`);

--
-- Indexes for table `carts`
--
ALTER TABLE `carts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `customerId` (`customerId`),
  ADD KEY `fk_2` (`couponId`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `color_collections`
--
ALTER TABLE `color_collections`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `contactenquiries`
--
ALTER TABLE `contactenquiries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `contact_enquiries_email` (`email`),
  ADD KEY `contact_enquiries_status` (`status`),
  ADD KEY `contact_enquiries_created_at` (`createdAt`),
  ADD KEY `contactenquiries_email` (`email`),
  ADD KEY `contactenquiries_status` (`status`),
  ADD KEY `contactenquiries_created_at` (`createdAt`);

--
-- Indexes for table `coupons`
--
ALTER TABLE `coupons`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `customeraddresses`
--
ALTER TABLE `customeraddresses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_1` (`customerId`),
  ADD KEY `customer_addresses_customer_id_is_default` (`customerId`,`isDefault`),
  ADD KEY `customeraddresses_customer_id_is_default` (`customerId`,`isDefault`);

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `referralCode` (`referralCode`);

--
-- Indexes for table `inventorymovementlogs`
--
ALTER TABLE `inventorymovementlogs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_1` (`productId`),
  ADD KEY `fk_2` (`variantId`),
  ADD KEY `fk_3` (`orderId`),
  ADD KEY `inventory_movement_logs_product_id` (`productId`),
  ADD KEY `inventory_movement_logs_variant_id` (`variantId`),
  ADD KEY `inventory_movement_logs_order_id` (`orderId`),
  ADD KEY `inventorymovementlogs_product_id` (`productId`),
  ADD KEY `inventorymovementlogs_variant_id` (`variantId`),
  ADD KEY `inventorymovementlogs_order_id` (`orderId`);

--
-- Indexes for table `marketingmessages`
--
ALTER TABLE `marketingmessages`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `orderitems`
--
ALTER TABLE `orderitems`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_1` (`orderId`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `orderNumber` (`orderNumber`),
  ADD UNIQUE KEY `razorpay_payment_id` (`razorpay_payment_id`),
  ADD UNIQUE KEY `razorpay_order_id` (`razorpay_order_id`),
  ADD KEY `fk_1` (`customerId`),
  ADD KEY `fk_2` (`couponId`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD UNIQUE KEY `sku` (`sku`),
  ADD KEY `fk_1` (`categoryId`),
  ADD KEY `fk_2` (`subCategoryId`);

--
-- Indexes for table `productvariants`
--
ALTER TABLE `productvariants`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `sku` (`sku`),
  ADD UNIQUE KEY `product_variants_product_id_sku` (`productId`,`sku`),
  ADD UNIQUE KEY `productvariants_product_id_sku` (`productId`,`sku`),
  ADD KEY `fk_1` (`productId`);

--
-- Indexes for table `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_1` (`productId`),
  ADD KEY `fk_2` (`customerId`),
  ADD KEY `fk_3` (`orderId`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `searchkeywords`
--
ALTER TABLE `searchkeywords`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `keyword` (`keyword`),
  ADD UNIQUE KEY `search_keywords_keyword` (`keyword`),
  ADD KEY `fk_1` (`category_id`);

--
-- Indexes for table `sitesettings`
--
ALTER TABLE `sitesettings`
  ADD PRIMARY KEY (`key`),
  ADD UNIQUE KEY `key_2` (`key`);

--
-- Indexes for table `subcategories`
--
ALTER TABLE `subcategories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `fk_1` (`categoryId`);

--
-- Indexes for table `supporttickets`
--
ALTER TABLE `supporttickets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_1` (`customerId`),
  ADD KEY `fk_2` (`orderId`);

--
-- Indexes for table `trendingcaches`
--
ALTER TABLE `trendingcaches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `wishlists`
--
ALTER TABLE `wishlists`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `wishlists_customer_id_product_id_variant_id` (`customerId`,`productId`,`variantId`),
  ADD KEY `fk_1` (`customerId`),
  ADD KEY `fk_2` (`productId`),
  ADD KEY `fk_3` (`variantId`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `adminusers`
--
ALTER TABLE `adminusers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=120001;

--
-- AUTO_INCREMENT for table `banners`
--
ALTER TABLE `banners`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=120002;

--
-- AUTO_INCREMENT for table `cartitems`
--
ALTER TABLE `cartitems`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `carts`
--
ALTER TABLE `carts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=120002;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=150001;

--
-- AUTO_INCREMENT for table `color_collections`
--
ALTER TABLE `color_collections`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=120001;

--
-- AUTO_INCREMENT for table `contactenquiries`
--
ALTER TABLE `contactenquiries`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `coupons`
--
ALTER TABLE `coupons`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=120001;

--
-- AUTO_INCREMENT for table `customeraddresses`
--
ALTER TABLE `customeraddresses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `customers`
--
ALTER TABLE `customers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=120002;

--
-- AUTO_INCREMENT for table `inventorymovementlogs`
--
ALTER TABLE `inventorymovementlogs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=90003;

--
-- AUTO_INCREMENT for table `marketingmessages`
--
ALTER TABLE `marketingmessages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=180001;

--
-- AUTO_INCREMENT for table `orderitems`
--
ALTER TABLE `orderitems`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=120002;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=120002;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=180001;

--
-- AUTO_INCREMENT for table `productvariants`
--
ALTER TABLE `productvariants`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=150002;

--
-- AUTO_INCREMENT for table `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=120001;

--
-- AUTO_INCREMENT for table `searchkeywords`
--
ALTER TABLE `searchkeywords`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=210001;

--
-- AUTO_INCREMENT for table `subcategories`
--
ALTER TABLE `subcategories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=90002;

--
-- AUTO_INCREMENT for table `supporttickets`
--
ALTER TABLE `supporttickets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `trendingcaches`
--
ALTER TABLE `trendingcaches`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `wishlists`
--
ALTER TABLE `wishlists`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `adminusers`
--
ALTER TABLE `adminusers`
  ADD CONSTRAINT `AdminUsers_fk_1` FOREIGN KEY (`roleId`) REFERENCES `roles` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `cartitems`
--
ALTER TABLE `cartitems`
  ADD CONSTRAINT `CartItems_fk_1` FOREIGN KEY (`cartId`) REFERENCES `carts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `CartItems_fk_2` FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  ADD CONSTRAINT `CartItems_fk_3` FOREIGN KEY (`variantId`) REFERENCES `productvariants` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `carts`
--
ALTER TABLE `carts`
  ADD CONSTRAINT `Carts_fk_1` FOREIGN KEY (`customerId`) REFERENCES `customers` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Carts_fk_2` FOREIGN KEY (`couponId`) REFERENCES `coupons` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `customeraddresses`
--
ALTER TABLE `customeraddresses`
  ADD CONSTRAINT `CustomerAddresses_fk_1` FOREIGN KEY (`customerId`) REFERENCES `customers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `inventorymovementlogs`
--
ALTER TABLE `inventorymovementlogs`
  ADD CONSTRAINT `InventoryMovementLogs_fk_1` FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  ADD CONSTRAINT `InventoryMovementLogs_fk_2` FOREIGN KEY (`variantId`) REFERENCES `productvariants` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `InventoryMovementLogs_fk_3` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `orderitems`
--
ALTER TABLE `orderitems`
  ADD CONSTRAINT `OrderItems_fk_1` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `Orders_fk_1` FOREIGN KEY (`customerId`) REFERENCES `customers` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Orders_fk_2` FOREIGN KEY (`couponId`) REFERENCES `coupons` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `Products_fk_1` FOREIGN KEY (`categoryId`) REFERENCES `categories` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  ADD CONSTRAINT `Products_fk_2` FOREIGN KEY (`subCategoryId`) REFERENCES `subcategories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `productvariants`
--
ALTER TABLE `productvariants`
  ADD CONSTRAINT `ProductVariants_fk_1` FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `Reviews_fk_1` FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Reviews_fk_2` FOREIGN KEY (`customerId`) REFERENCES `customers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Reviews_fk_3` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `searchkeywords`
--
ALTER TABLE `searchkeywords`
  ADD CONSTRAINT `SearchKeywords_fk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `subcategories`
--
ALTER TABLE `subcategories`
  ADD CONSTRAINT `SubCategories_fk_1` FOREIGN KEY (`categoryId`) REFERENCES `categories` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `supporttickets`
--
ALTER TABLE `supporttickets`
  ADD CONSTRAINT `SupportTickets_fk_1` FOREIGN KEY (`customerId`) REFERENCES `customers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `SupportTickets_fk_2` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `wishlists`
--
ALTER TABLE `wishlists`
  ADD CONSTRAINT `Wishlists_fk_1` FOREIGN KEY (`customerId`) REFERENCES `customers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Wishlists_fk_2` FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  ADD CONSTRAINT `Wishlists_fk_3` FOREIGN KEY (`variantId`) REFERENCES `productvariants` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
