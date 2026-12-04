// Medicines UI: catalogue, stock adjustments and expiry dates (staff only).
window.FeatureUI = window.FeatureUI || {};

FeatureUI.medicines = {
  editingId: null,

  async render(panel) {
    const medicines = await api('/api/medicines');
    const editing = this.editingId
      ? medicines.find((medicine) => medicine.medicine_id === this.editingId)
      : null;

    panel.innerHTML = `
      <div class="split">
        <form id="medicine-form" class="card">
          <h2>${editing ? 'Edit medicine' : 'Add medicine'}</h2>
          <label>Name<input name="medicine_name" required value="${esc(
            editing?.medicine_name || ''
          )}"></label>
          <label>Description<textarea name="description" rows="2">${esc(
            editing?.description || ''
          )}</textarea></label>
          <label>Unit price<input name="unit_price" type="number" step="0.01" min="0" required value="${esc(
            editing?.unit_price ?? ''
          )}"></label>
          <label>Stock quantity<input name="stock_quantity" type="number" step="0.01" min="0" value="${esc(
            editing?.stock_quantity ?? 0
          )}"></label>
          <label>Reorder level<input name="reorder_level" type="number" step="0.01" min="0" value="${esc(
            editing?.reorder_level ?? 10
          )}"></label>
          <label>Expiry date<input name="expiry_date" type="date" value="${esc(
            editing?.expiry_date || ''
          )}"></label>
          <div class="actions">
            <button type="submit">${editing ? 'Save changes' : 'Add medicine'}</button>
            ${
              editing
                ? '<button type="button" class="secondary" id="medicine-cancel">Cancel</button>'
                : ''
            }
          </div>
        </form>

        <div class="card">
          <h2>Inventory <span class="count">${medicines.length}</span></h2>
          ${
            medicines.length
              ? `<table>
                  <thead><tr><th>Name</th><th>Price</th><th>Stock</th><th>Reorder at</th><th>Expiry</th><th></th></tr></thead>
                  <tbody>
                    ${medicines
                      .map(
                        (medicine) => `<tr>
                          <td><strong>${esc(medicine.medicine_name)}</strong><br><span class="muted">${esc(
                          medicine.description || ''
                        )}</span></td>
                          <td>${money(medicine.unit_price)}</td>
                          <td class="${
                            Number(medicine.stock_quantity) <= Number(medicine.reorder_level)
                              ? 'low-stock'
                              : ''
                          }">${esc(medicine.stock_quantity)}</td>
                          <td>${esc(medicine.reorder_level)}</td>
                          <td>${esc(medicine.expiry_date || '—')}</td>
                          <td class="row-actions">
                            <button class="small secondary" data-stock="${
                              medicine.medicine_id
                            }">Stock</button>
                            <button class="small secondary" data-edit="${
                              medicine.medicine_id
                            }">Edit</button>
                            <button class="small danger" data-delete="${
                              medicine.medicine_id
                            }">Delete</button>
                          </td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>`
              : '<p class="muted">No medicines yet.</p>'
          }
        </div>
      </div>`;

    const form = $('#medicine-form');
    if ($('#medicine-cancel')) {
      $('#medicine-cancel').onclick = () => {
        this.editingId = null;
        this.render(panel);
      };
    }

    form.onsubmit = async (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const id = this.editingId;
      try {
        if (id) await api(`/api/medicines/${id}`, { method: 'PUT', body: data });
        else await api('/api/medicines', { method: 'POST', body: data });
        toast(id ? 'Medicine updated.' : 'Medicine added.');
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

    $$('[data-stock]', panel).forEach((button) => {
      button.onclick = () => {
        const medicine = medicines.find(
          (item) => item.medicine_id === Number(button.dataset.stock)
        );
        openDialog(
          `Stock — ${medicine.medicine_name}`,
          [
            {
              name: 'type',
              label: 'Operation',
              type: 'select',
              value: 'STOCK_IN',
              options: [
                { value: 'STOCK_IN', label: 'Stock in (+)' },
                { value: 'DISPENSE', label: 'Dispense (-)' },
                { value: 'RETURN', label: 'Return to stock (+)' },
                { value: 'ADJUSTMENT', label: 'Set exact stock' },
              ],
            },
            {
              name: 'quantity',
              label: 'Quantity',
              type: 'number',
              step: '0.01',
              min: 0,
              required: true,
              value: medicine.stock_quantity,
            },
            { name: 'notes', label: 'Notes', value: '' },
          ],
          async (data) => {
            await api(`/api/medicines/${medicine.medicine_id}/stock`, {
              method: 'PATCH',
              body: data,
            });
            toast('Stock updated.');
            await this.render(panel);
          }
        );
      };
    });

    $$('[data-delete]', panel).forEach((button) => {
      button.onclick = async () => {
        if (!confirm('Delete this medicine?')) return;
        try {
          await api(`/api/medicines/${button.dataset.delete}`, { method: 'DELETE' });
          toast('Medicine deleted.');
          await this.render(panel);
        } catch (error) {
          toast(error.message, true);
        }
      };
    });
  },
};
