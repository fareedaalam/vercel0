-- Seeding initial data from existing mock data

-- Insert patients
INSERT OR REPLACE INTO patients (id, name, age, gender, phone, address, balance_due, last_visit, medical_history) VALUES
(1, 'John Smith', 45, 'Male', '+1-555-0123', '123 Main St, Springfield, IL', 150.0, '2024-01-15', '["Hypertension", "Diabetes Type 2"]'),
(2, 'Sarah Johnson', 32, 'Female', '+1-555-0456', '456 Oak Ave, Springfield, IL', 0.0, '2024-01-20', '["Asthma"]'),
(3, 'Michael Brown', 28, 'Male', '+1-555-0789', '789 Pine Rd, Springfield, IL', 75.5, '2024-01-18', '["Allergies"]'),
(4, 'Emily Davis', 55, 'Female', '+1-555-0321', '321 Elm St, Springfield, IL', 200.0, '2024-01-12', '["Arthritis", "High Cholesterol"]'),
(5, 'Robert Wilson', 38, 'Male', '+1-555-0654', '654 Maple Dr, Springfield, IL', 0.0, '2024-01-22', '["Migraine"]');

-- Insert medicines
INSERT OR REPLACE INTO medicines (id, name, category, quantity, expiry_date, price_per_unit, reorder_level, supplier, batch_number) VALUES
(1, 'Amoxicillin 500mg', 'Antibiotic', 45, '2024-12-15', 2.5, 20, 'PharmaCorp', 'AMX2024001'),
(2, 'Ibuprofen 400mg', 'Pain Relief', 8, '2024-08-30', 1.25, 15, 'MediSupply', 'IBU2024002'),
(3, 'Metformin 850mg', 'Diabetes', 120, '2025-03-20', 3.75, 30, 'DiabetesCare', 'MET2024003'),
(4, 'Lisinopril 10mg', 'Hypertension', 5, '2024-06-10', 4.2, 25, 'CardioMeds', 'LIS2024004'),
(5, 'Omeprazole 20mg', 'Gastric', 85, '2024-11-25', 2.8, 20, 'GastroPharm', 'OME2024005'),
(6, 'Salbutamol Inhaler', 'Respiratory', 25, '2025-01-15', 12.5, 10, 'RespiraCare', 'SAL2024006');

-- Insert sales records (mapping patient names to IDs)
INSERT OR REPLACE INTO sales (id, date, patient_id, medicine_id, quantity, unit_price, total_amount, payment_status) VALUES
(1, '2024-01-22', 1, 3, 30, 3.75, 112.5, 'Paid'),
(2, '2024-01-22', 2, 6, 1, 12.5, 12.5, 'Paid'),
(3, '2024-01-21', 3, 2, 20, 1.25, 25.0, 'Pending'),
(4, '2024-01-20', 4, 4, 30, 4.2, 126.0, 'Pending'),
(5, '2024-01-19', 5, 1, 21, 2.5, 52.5, 'Paid'),
(6, '2024-01-18', 1, 5, 14, 2.8, 39.2, 'Pending');

-- Insert daily stats
INSERT OR REPLACE INTO daily_stats (date, patients_count, revenue) VALUES
('2024-01-15', 8, 245.5),
('2024-01-16', 12, 380.75),
('2024-01-17', 6, 156.25),
('2024-01-18', 15, 425.8),
('2024-01-19', 9, 298.4),
('2024-01-20', 11, 342.6),
('2024-01-21', 7, 189.3),
('2024-01-22', 13, 456.9);
