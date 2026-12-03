// [M4] Shared layout configuration for the medicine pages.
import { initLayout } from '/SHARED/Frontend/Layout/layout.js';

const LINKS = [
  { label: 'Medicines', href: '/modules/M4/Pages/MedicineList.html' },
  { label: 'Add medicine', href: '/modules/M4/Pages/AddEditMedicine.html' },
];

export function initMedicineLayout(active) {
  initLayout({
    brand: 'Vet Clinic',
    subtitle: 'Medicine Management',
    links: LINKS,
    active,
  });
}
