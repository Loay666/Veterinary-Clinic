// Pets UI: add / edit / delete pets. Owners only see their own pets.
window.FeatureUI = window.FeatureUI || {};

FeatureUI.pets = {
  editingId: null,

  async render(panel) {
    const staff = isStaff(state.user);
    const [pets, owners] = await Promise.all([
      api('/api/pets'),
      staff ? api('/api/auth/users?role=OWNER') : Promise.resolve([]),
    ]);
    const editing = this.editingId ? pets.find((pet) => pet.pet_id === this.editingId) : null;

    const ownerOptions = owners
      .map(
        (owner) =>
          `<option value="${owner.user_id}" ${
            editing && editing.owner_id === owner.user_id ? 'selected' : ''
          }>${esc(owner.full_name)} (${esc(owner.email)})</option>`
      )
      .join('');

    panel.innerHTML = `
      <div class="split">
        <form id="pet-form" class="card">
          <h2>${editing ? 'Edit pet' : 'Add pet'}</h2>
          ${
            staff
              ? `<label>Owner<select name="owner_id" required>${
                  ownerOptions || '<option value="">No owners registered yet</option>'
                }</select></label>`
              : ''
          }
          <label>Pet name<input name="pet_name" required value="${esc(editing?.pet_name || '')}"></label>
          <label>Species<input name="species" required placeholder="Dog, cat, bird…" value="${esc(
            editing?.species || ''
          )}"></label>
          <label>Breed<input name="breed" value="${esc(editing?.breed || '')}"></label>
          <label>Gender<select name="gender">
            <option value="">Not set</option>
            ${['MALE', 'FEMALE', 'UNKNOWN']
              .map(
                (gender) =>
                  `<option value="${gender}" ${
                    editing?.gender === gender ? 'selected' : ''
                  }>${gender}</option>`
              )
              .join('')}
          </select></label>
          <label>Date of birth<input name="date_of_birth" type="date" value="${esc(
            editing?.date_of_birth || ''
          )}"></label>
          <label>Weight (kg)<input name="weight" type="number" step="0.01" min="0.01" value="${esc(
            editing?.weight || ''
          )}"></label>
          <label>Notes<textarea name="notes" rows="2">${esc(editing?.notes || '')}</textarea></label>
          <div class="actions">
            <button type="submit">${editing ? 'Save changes' : 'Add pet'}</button>
            ${
              editing
                ? '<button type="button" class="secondary" id="pet-cancel">Cancel</button>'
                : ''
            }
          </div>
        </form>

        <div class="card">
          <h2>${staff ? 'All pets' : 'My pets'} <span class="count">${pets.length}</span></h2>
          ${
            pets.length
              ? `<table>
                  <thead><tr><th>Name</th><th>Species</th><th>Breed</th><th>Gender</th>${
                    staff ? '<th>Owner</th>' : ''
                  }<th></th></tr></thead>
                  <tbody>
                    ${pets
                      .map(
                        (pet) => `<tr>
                          <td><strong>${esc(pet.pet_name)}</strong></td>
                          <td>${esc(pet.species)}</td>
                          <td>${esc(pet.breed || '—')}</td>
                          <td>${esc(pet.gender || '—')}</td>
                          ${staff ? `<td>${esc(pet.owner_name)}</td>` : ''}
                          <td class="row-actions">
                            <button class="small secondary" data-edit="${pet.pet_id}">Edit</button>
                            <button class="small danger" data-delete="${pet.pet_id}">Delete</button>
                          </td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>`
              : '<p class="muted">No pets yet.</p>'
          }
        </div>
      </div>`;

    const form = $('#pet-form');
    if ($('#pet-cancel')) {
      $('#pet-cancel').onclick = () => {
        this.editingId = null;
        this.render(panel);
      };
    }

    form.onsubmit = async (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const id = this.editingId;
      try {
        if (id) await api(`/api/pets/${id}`, { method: 'PUT', body: data });
        else await api('/api/pets', { method: 'POST', body: data });
        toast(id ? 'Pet updated.' : 'Pet added.');
        this.editingId = null;
        await this.render(panel);
      } catch (error) {
        toast(error.message, true);
      }
    };

    $$('[data-edit]', panel).forEach((button) => {
      button.onclick = () => {
        this.editingId = Number(button.dataset.edit);
        this.render(panel);
      };
    });

    $$('[data-delete]', panel).forEach((button) => {
      button.onclick = async () => {
        if (!confirm('Delete this pet?')) return;
        try {
          await api(`/api/pets/${button.dataset.delete}`, { method: 'DELETE' });
          toast('Pet deleted.');
          await this.render(panel);
        } catch (error) {
          toast(error.message, true);
        }
      };
    });
  },
};
