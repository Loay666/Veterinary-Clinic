// Medical records UI: visits with diagnosis, treatment and notes (staff only).
window.FeatureUI = window.FeatureUI || {};

FeatureUI.records = {
  async render(panel) {
    const [visits, pets, appointments, medicines, vets] = await Promise.all([
      api('/api/records'),
      api('/api/pets'),
      api('/api/appointments'),
      api('/api/medicines'),
      api('/api/auth/users?role=VETERINARIAN'),
    ]);

    const openAppointments = appointments.filter((appointment) => !appointment.has_visit);
    const petOptions = pets
      .map(
        (pet) =>
          `<option value="${pet.pet_id}">${esc(pet.pet_name)} · ${esc(pet.species)} · ${esc(
            pet.owner_name
          )}</option>`
      )
      .join('');
    const appointmentOptions = openAppointments
      .map(
        (appointment) =>
          `<option value="${appointment.appointment_id}">#${appointment.appointment_id} · ${esc(
            appointment.pet_name
          )} · ${fmtDate(appointment.appointment_date)}</option>`
      )
      .join('');
    const medicineOptions = medicines
      .map(
        (medicine) =>
          `<option value="${medicine.medicine_id}">${esc(medicine.medicine_name)} (${money(
            medicine.unit_price
          )})</option>`
      )
      .join('');
    const vetOptions = vets
      .map(
        (vet) =>
          `<option value="${vet.user_id}" ${
            vet.user_id === state.user.user_id ? 'selected' : ''
          }>${esc(vet.full_name)}</option>`
      )
      .join('');

    panel.innerHTML = `
      <div class="card">
        <h2>Add a visit</h2>
        <form id="visit-form" class="form-grid">
          <label>Pet<select name="pet_id" required>${
            petOptions || '<option value="">No pets</option>'
          }</select></label>
          <label>Appointment (optional)<select name="appointment_id">
            <option value="">Walk-in / no appointment</option>${appointmentOptions}
          </select></label>
          <label>Veterinarian<select name="veterinarian_id">${vetOptions}</select></label>
          <label>Visit date<input name="visit_date" type="datetime-local"></label>
          <label>Notes<textarea name="notes" rows="2"></textarea></label>
          <label>Medical notes<textarea name="medical_notes" rows="2"></textarea></label>
          <label>Allergies<input name="allergies"></label>
          <label>Diagnosis<input name="diagnosis_name" placeholder="e.g. Dermatitis"></label>
          <label>Diagnosis details<textarea name="diagnosis_description" rows="2"></textarea></label>
          <label>Treatment<textarea name="treatment_description" rows="2"></textarea></label>
          <label>Medicine<select name="medicine_id"><option value="">None</option>${medicineOptions}</select></label>
          <label>Dosage<input name="dosage" placeholder="e.g. 250 mg"></label>
          <label>Duration<input name="duration" placeholder="e.g. 7 days"></label>
          <div class="actions"><button type="submit" ${
            pets.length ? '' : 'disabled'
          }>Save visit</button></div>
        </form>
      </div>

      <div class="card">
        <h2>Medical records <span class="count">${visits.length}</span></h2>
        ${
          visits.length
            ? `<table>
                <thead><tr><th>Date</th><th>Pet</th><th>Owner</th><th>Vet</th><th>Diagnosis</th><th>Treatment</th><th>Invoice</th><th></th></tr></thead>
                <tbody>
                  ${visits
                    .map(
                      (visit) => `<tr>
                        <td>${fmtDate(visit.visit_date)}</td>
                        <td><strong>${esc(visit.pet_name)}</strong><br><span class="muted">${esc(
                        visit.species
                      )}</span></td>
                        <td>${esc(visit.owner_name)}</td>
                        <td>${esc(visit.veterinarian_name || '—')}</td>
                        <td>${esc(visit.diagnoses || '—')}</td>
                        <td>${esc(visit.treatments || '—')}</td>
                        <td>${
                          visit.invoice_id
                            ? `#${visit.invoice_id}`
                            : '<span class="muted">—</span>'
                        }</td>
                        <td class="row-actions"><button class="small danger" data-delete="${
                          visit.visit_id
                        }">Delete</button></td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>`
            : '<p class="muted">No visits recorded yet.</p>'
        }
      </div>`;

    const form = $('#visit-form');
    if (pets.length) {
      form.onsubmit = async (event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        data.visit_date = data.visit_date ? toDbDateTime(data.visit_date) : '';
        try {
          await api('/api/records', { method: 'POST', body: data });
          toast('Visit saved.');
          await this.render(panel);
        } catch (error) {
          toast(error.message, true);
        }
      };
    }

    $$('[data-delete]', panel).forEach((button) => {
      button.onclick = async () => {
        if (!confirm('Delete this visit and its medical record?')) return;
        try {
          await api(`/api/records/${button.dataset.delete}`, { method: 'DELETE' });
          toast('Visit deleted.');
          await this.render(panel);
        } catch (error) {
          toast(error.message, true);
        }
      };
    });
  },
};
