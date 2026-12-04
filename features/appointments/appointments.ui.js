// Appointments UI: owners book and cancel; staff manage all appointments.
window.FeatureUI = window.FeatureUI || {};

FeatureUI.appointments = {
  async render(panel) {
    const staff = isStaff(state.user);
    const [appointments, pets, vets] = await Promise.all([
      api('/api/appointments'),
      api('/api/pets'),
      staff ? api('/api/auth/users?role=VETERINARIAN') : Promise.resolve([]),
    ]);

    const statuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];

    const petOptions = pets
      .map(
        (pet) =>
          `<option value="${pet.pet_id}">${esc(pet.pet_name)} · ${esc(pet.species)}${
            staff ? ` · ${esc(pet.owner_name)}` : ''
          }</option>`
      )
      .join('');

    const vetOptions = vets
      .map((vet) => `<option value="${vet.user_id}">${esc(vet.full_name)}</option>`)
      .join('');

    panel.innerHTML = `
      <div class="split">
        <form id="appointment-form" class="card">
          <h2>${staff ? 'New appointment' : 'Book an appointment'}</h2>
          ${
            pets.length
              ? `<label>Pet<select name="pet_id" required>${petOptions}</select></label>`
              : '<p class="error">Add a pet first, then come back to book.</p>'
          }
          <label>Date and time<input name="appointment_date" type="datetime-local" required></label>
          ${staff ? `<label>Veterinarian<select name="veterinarian_id">${vetOptions}</select></label>` : ''}
          <label>Reason<textarea name="reason" rows="2" placeholder="Checkup, vaccination…"></textarea></label>
          ${
            staff
              ? `<label>Status<select name="status">${statuses
                  .map((status) => `<option value="${status}">${status}</option>`)
                  .join('')}</select></label>`
              : ''
          }
          <div class="actions"><button type="submit" ${
            pets.length ? '' : 'disabled'
          }>Book</button></div>
        </form>

        <div class="card">
          <h2>${staff ? 'All appointments' : 'My appointments'} <span class="count">${
            appointments.length
          }</span></h2>
          ${
            appointments.length
              ? `<table>
                  <thead><tr><th>Pet</th><th>Owner</th><th>Vet</th><th>When</th><th>Reason</th><th>Status</th><th></th></tr></thead>
                  <tbody>
                    ${appointments
                      .map(
                        (appointment) => `<tr>
                          <td><strong>${esc(appointment.pet_name)}</strong></td>
                          <td>${esc(appointment.owner_name)}</td>
                          <td>${esc(appointment.veterinarian_name || '—')}</td>
                          <td>${fmtDate(appointment.appointment_date)}</td>
                          <td>${esc(appointment.reason || '—')}</td>
                          <td><span class="badge ${appointment.status.toLowerCase()}">${esc(
                          appointment.status
                        )}</span></td>
                          <td class="row-actions">
                            ${
                              staff
                                ? `<select data-status="${
                                    appointment.appointment_id
                                  }" class="inline">${statuses
                                    .map(
                                      (status) =>
                                        `<option value="${status}" ${
                                          appointment.status === status ? 'selected' : ''
                                        }>${status}</option>`
                                    )
                                    .join('')}</select>`
                                : ['PENDING', 'CONFIRMED'].includes(appointment.status)
                                ? `<button class="small danger" data-cancel="${appointment.appointment_id}">Cancel</button>`
                                : ''
                            }
                          </td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>`
              : '<p class="muted">No appointments yet.</p>'
          }
        </div>
      </div>`;

    const form = $('#appointment-form');
    if (pets.length) {
      form.onsubmit = async (event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        data.appointment_date = toDbDateTime(data.appointment_date);
        try {
          await api('/api/appointments', { method: 'POST', body: data });
          toast('Appointment booked.');
          await this.render(panel);
        } catch (error) {
          toast(error.message, true);
        }
      };
    }

    $$('[data-status]', panel).forEach((select) => {
      select.onchange = async () => {
        try {
          await api(`/api/appointments/${select.dataset.status}`, {
            method: 'PATCH',
            body: { status: select.value },
          });
          toast('Status updated.');
          await this.render(panel);
        } catch (error) {
          toast(error.message, true);
        }
      };
    });

    $$('[data-cancel]', panel).forEach((button) => {
      button.onclick = async () => {
        if (!confirm('Cancel this appointment?')) return;
        try {
          await api(`/api/appointments/${button.dataset.cancel}`, {
            method: 'PATCH',
            body: { status: 'CANCELLED' },
          });
          toast('Appointment cancelled.');
          await this.render(panel);
        } catch (error) {
          toast(error.message, true);
        }
      };
    });
  },
};
