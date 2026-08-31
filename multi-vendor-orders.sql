INSERT INTO `users` (`id`, `name`, `email`, `user_type`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`) VALUES
(2, 'John Doe', 'john@example.com', 'customer', NULL, '$2y$12$9G4nesKSTmgfPX1p6O/RBuzOc2QF.tlmjIzl6UsaYRtLI.aBZRZMW', NULL, '2026-08-27 14:42:13', '2026-08-27 14:42:13'),
(3, 'vendor name', 'vendor@example.com', 'vendor', NULL, '$2y$12$mGKDlgahYZoWN4tYQ8fHOez5ITG9.eoH/D0cYjR4z0jH3pYOg237u', NULL, '2026-08-27 15:19:46', '2026-08-27 15:19:46'),
(4, 'Delivery Jade Fleming', 'delivery.zybofil@mailinator.com', 'delivery_partner', NULL, '$2y$12$dL44rU50/93z5iTw/fVHruHOhxXy35fXa1iG1CWItSxbGwMtXSr1u', NULL, '2026-08-27 15:59:00', '2026-08-27 15:59:00'),
(5, 'Delivery1 Jade Fleming', 'delivery1.zybofil@mailinator.com', 'delivery_partner', NULL, '$2y$12$wm2eOTvDUHyaQymoOzyZkOzur87ggPeW8RgWTHpIga7WESjUVrVrK', NULL, '2026-08-27 16:01:31', '2026-08-27 16:01:31'),
(6, 'Cassady Blackburn', 'jyfaxyme@mailinator.com', 'vendor', NULL, '$2y$12$cJiLNgLUDhV6hgic/DQ7Xelng3RpzEZ59GgAtDZOSxIj/cNSCFliu', NULL, '2026-08-27 16:14:57', '2026-08-27 16:14:57'),
(7, 'Delivery Partner', 'dp@example.com', 'delivery_partner', NULL, '$2y$12$V3/bbsAV8Lx1LQXtKlCTWerkwbrOk0fqJtdCspTnrf.QUm/wpAZ1G', NULL, '2026-08-29 06:01:01', '2026-08-29 06:01:01'),
(8, 'Mohammad Junaid Alam', 'junaidalampersonal@gmail.com', 'customer', NULL, '$2y$12$bY28Wjq9bMRPiUkBBNBv2..E.YKCq8RRdwY1YF2o0IVYYq9Q3ClpK', NULL, '2026-08-29 17:17:33', '2026-08-29 17:17:33');

INSERT INTO `vendors` (`id`, `user_id`, `store_name`, `status`, `created_at`, `updated_at`) VALUES
(4, 6, 'Electronics', 'active', '2026-08-28 14:18:26', '2026-08-28 15:41:59'),
(2, 6, 'Eatables', 'active', '2026-08-28 04:24:26', '2026-08-28 15:44:06'),
(5, 3, 'Furniture', 'active', '2026-08-29 06:03:11', '2026-08-29 06:03:11'),
(3, 6, 'Apparel', 'active', '2026-08-28 12:24:40', '2026-08-28 15:42:18');

INSERT INTO `products` (`id`, `vendor_id`, `name`, `price`, `stock`, `status`, `created_at`, `updated_at`) VALUES
(3, 3, 'Denim Jacket (L)', 3000.00, 13, 'active', '2026-08-28 15:42:48', '2026-08-28 15:42:48'),
(2, 2, 'Instant Coffee', 599.99, 28, 'active', '2026-08-28 12:05:49', '2026-08-28 15:44:21'),
(5, 3, 'Leather Jacket (M)', 8000.00, 23, 'active', '2026-08-28 17:53:31', '2026-08-28 17:53:31'),
(4, 4, 'Microphone', 1200.00, 5, 'active', '2026-08-28 15:43:11', '2026-08-28 15:43:11'),
(6, 5, '3 Seater Sofa', 10000.00, 12, 'active', '2026-08-29 06:04:06', '2026-08-29 06:06:13'),
(7, 5, '1 Seater Sofa', 6000.00, 15, 'active', '2026-08-29 06:05:58', '2026-08-29 06:05:58');

INSERT INTO `orders` (`id`, `customer_id`, `vendor_id`, `delivery_partner_id`, `total_amount`, `status`, `created_at`, `updated_at`) VALUES
(1, 2, 3, NULL, 11000.00, 'pending', '2026-08-28 18:04:55', '2026-08-28 18:04:55'),
(2, 2, 3, NULL, 44000.00, 'pending', '2026-08-28 18:08:55', '2026-08-28 18:08:55'),
(3, 2, 3, NULL, 22000.00, 'cancelled', '2026-08-28 18:11:32', '2026-08-29 12:21:52'),
(4, 2, 3, NULL, 22000.00, 'pending', '2026-08-29 05:37:22', '2026-08-29 05:37:22'),
(5, 2, 4, 7, 6000.00, 'ready', '2026-08-29 05:58:18', '2026-08-29 15:03:06'),
(6, 2, 5, NULL, 90000.00, 'cancelled', '2026-08-29 06:07:34', '2026-08-29 12:05:10'),
(7, 8, 2, NULL, 1199.98, 'pending', '2026-08-29 17:17:51', '2026-08-29 17:17:51');

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `quantity`, `price`, `created_at`, `updated_at`) VALUES
(1, 1, 3, 1, 3000.00, '2026-08-28 18:04:55', '2026-08-28 18:04:55'),
(2, 1, 5, 1, 8000.00, '2026-08-28 18:04:55', '2026-08-28 18:04:55'),
(3, 2, 3, 4, 3000.00, '2026-08-28 18:08:55', '2026-08-28 18:08:55'),
(4, 2, 5, 4, 8000.00, '2026-08-28 18:08:55', '2026-08-28 18:08:55'),
(5, 3, 3, 2, 6000.00, '2026-08-28 18:11:32', '2026-08-28 18:11:32'),
(6, 3, 5, 2, 16000.00, '2026-08-28 18:11:32', '2026-08-28 18:11:32'),
(7, 4, 3, 2, 3000.00, '2026-08-29 05:37:22', '2026-08-29 05:37:22'),
(8, 4, 5, 2, 8000.00, '2026-08-29 05:37:22', '2026-08-29 05:37:22'),
(9, 5, 4, 5, 1200.00, '2026-08-29 05:58:18', '2026-08-29 05:58:18'),
(10, 6, 7, 15, 6000.00, '2026-08-29 06:07:34', '2026-08-29 06:07:34'),
(11, 7, 2, 2, 599.99, '2026-08-29 17:17:51', '2026-08-29 17:17:51');