// Billing UI: create invoices, record payments, view items/history (staff only).
window.FeatureUI = window.FeatureUI || {};

FeatureUI.billing = {
  cart: [],
  detailsId: null,

  async render(panel) {
    const [invoices, visits, services, medicines] = await Promise.all([
      api('/api/billing/invoices'),
      api('/api/records'),
      api('/api/billing/services'),
      api('/api/medicines'),
    ]);

    const openVisits = visits.filter((visit) => !visit.invoice_id);
    const visitOptions = openVisits
      .map(
        (visit) =>
          `<option value="${visit.visit_id}">#${visit.visit_id} · ${esc(visit.pet_name)} · ${esc(
            visit.owner_name
          )} · ${fmtDate(visit.visit_date)}</option>`
      )
      .join('');

    let details = null;
    if (this.detailsId) {
      details = await api(`/api/billing/invoices/${this.detailsId}`).catch(() => null);
    }

    panel.innerHTML = `
      <div class="split">
        <div class="card">
          <h2>Create invoice</h2>
          ${
            openVisits.length
              ? `<form id="invoice-form">
                  <label>Visit<select name="visit_id" required>${visitOptions}</select></label>
                  <label>Add item
                    <div class="inline-fields">
                      <select id="item-type">
                        <option value="SERVICE">Service</option>
                        <option value="MEDICINE">Medicine</option>
                      </select>
                      <select id="item-id"></select>
                      <input id="item-qty" type="number" min="0.01" step="0.01" value="1">
                      <button type="button" class="secondary" id="add-item">Add</button>
                    </div>
                  </label>
                  <ul id="cart" class="cart">
                    ${
                      this.cart
                        .map(
                          (item, index) => `<li>
                            <span>${esc(item.item_name)} × ${esc(item.quantity)}</span>
                            <span>${money(item.quantity * item.unit_price)}
                              <button type="button" class="small danger" data-remove="${index}">×</button>
                            </span>
                          </li>`
                        )
                        .join('') || '<li class="muted">No items yet.</li>'
                    }
                  </ul>
                  <div class="inline-fields">
                    <label>Discount<input name="discount" type="number" min="0" step="0.01" value="0"></label>
                    <label>Tax %<input name="tax_percent" type="number" min="0" step="0.01" value="9"></label>
                  </div>
                  <div class="actions">
                    <button type="submit" ${this.cart.length ? '' : 'disabled'}>Create invoice</button>
                  </div>
                </form>`
              : '<p class="muted">Every visit already has an invoice. Add a visit in Medical Records first.</p>'
          }
        </div>

        <div class="card">
          <h2>Invoices <span class="count">${invoices.length}</span></h2>
          ${
            invoices.length
              ? `<table>
                  <thead><tr><th>Number</th><th>Pet</th><th>Owner</th><th>Total</th><th>Paid</th><th>Remaining</th><th>Status</th><th></th></tr></thead>
                  <tbody>
                    ${invoices
                      .map(
                        (invoice) => `<tr>
                          <td><strong>${esc(invoice.invoice_number)}</strong><br><span class="muted">${fmtDate(
                          invoice.invoice_date
                        )}</span></td>
                          <td>${esc(invoice.pet_name)}</td>
                          <td>${esc(invoice.owner_name)}</td>
                          <td>${money(invoice.total_amount)}</td>
                          <td>${money(invoice.paid_amount)}</td>
                          <td>${money(invoice.remaining_amount)}</td>
                          <td>
                            <span class="badge ${String(invoice.payment_status).toLowerCase()}">${esc(
                          invoice.payment_status
                        )}</span><br>
                            <span class="muted">${esc(invoice.invoice_status)}</span>
                          </td>
                          <td class="row-actions">
                            <button class="small secondary" data-view="${
                              invoice.invoice_id
                            }">View</button>
                            ${
                              Number(invoice.remaining_amount) > 0 &&
                              invoice.invoice_status !== 'CANCELLED'
                                ? `<button class="small" data-pay="${invoice.invoice_id}">Pay</button>`
                                : ''
                            }
                            ${
                              invoice.invoice_status === 'DRAFT'
                                ? `<button class="small secondary" data-issue="${invoice.invoice_id}">Issue</button>`
                                : ''
                            }
                            ${
                              invoice.invoice_status !== 'CANCELLED'
                                ? `<button class="small danger" data-cancel-invoice="${invoice.invoice_id}">Cancel</button>`
                                : ''
                            }
                            <button class="small danger" data-delete-invoice="${
                              invoice.invoice_id
                            }">Delete</button>
                          </td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>`
              : '<p class="muted">No invoices yet.</p>'
          }
        </div>
      </div>
      <div id="invoice-details">${details ? this.detailsHtml(details) : ''}</div>`;

    const typeSelect = $('#item-type');
    const itemSelect = $('#item-id');
    if (typeSelect) {
      const fillItems = () => {
        const list = typeSelect.value === 'SERVICE' ? services : medicines;
        itemSelect.innerHTML = list
          .map((item) => {
            const id = typeSelect.value === 'SERVICE' ? item.service_id : item.medicine_id;
            const name = typeSelect.value === 'SERVICE' ? item.service_name : item.medicine_name;
            const price = typeSelect.value === 'SERVICE' ? item.price : item.unit_price;
            return `<option value="${id}" data-price="${price}" data-name="${esc(
              name
            )}">${esc(name)} — ${money(price)}</option>`;
          })
          .join('');
      };

      fillItems();
      typeSelect.onchange = fillItems;

      $('#add-item').onclick = () => {
        const option = itemSelect.selectedOptions[0];
        if (!option) return;
        const quantity = Number($('#item-qty').value);
        if (!Number.isFinite(quantity) || quantity <= 0) {
          toast('Quantity must be greater than 0.', true);
          return;
        }
        const id = Number(option.value);
        this.cart.push({
          item_type: typeSelect.value,
          service_id: typeSelect.value === 'SERVICE' ? id : null,
          medicine_id: typeSelect.value === 'MEDICINE' ? id : null,
          item_name: option.dataset.name,
          unit_price: Number(option.dataset.price),
          quantity,
        });
        this.render(panel);
      };

      $$('[data-remove]', panel).forEach((button) => {
        button.onclick = () => {
          this.cart.splice(Number(button.dataset.remove), 1);
          this.render(panel);
        };
      });

      $('#invoice-form').onsubmit = async (event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget));
        try {
          await api('/api/billing/invoices', {
            method: 'POST',
            body: {
              visit_id: Number(data.visit_id),
              discount: Number(data.discount || 0),
              tax_percent: Number(data.tax_percent || 0),
              items: this.cart,
            },
          });
          toast('Invoice created.');
          this.cart = [];
          await this.render(panel);
        } catch (error) {
          toast(error.message, true);
        }
      };
    }

    $$('[data-view]', panel).forEach((button) => {
      button.onclick = async () => {
        this.detailsId = Number(button.dataset.view);
        await this.render(panel);
        $('#invoice-details')?.scrollIntoView({ behavior: 'smooth' });
      };
    });

    $$('[data-pay]', panel).forEach((button) => {
      button.onclick = () => {
        const invoice = invoices.find(
          (item) => item.invoice_id === Number(button.dataset.pay)
        );
        openDialog(
          `Record payment — ${invoice.invoice_number}`,
          [
            {
              name: 'amount',
              label: `Amount (remaining ${money(invoice.remaining_amount)})`,
              type: 'number',
              step: '0.01',
              min: 0.01,
              value: invoice.remaining_amount,
              required: true,
            },
            {
              name: 'payment_method',
              label: 'Method',
              type: 'select',
              value: 'CASH',
              options: [
                { value: 'CASH', label: 'Cash' },
                { value: 'CARD', label: 'Card' },
                { value: 'BANK_TRANSFER', label: 'Bank transfer' },
              ],
            },
            { name: 'transaction_reference', label: 'Reference (optional)' },
            { name: 'notes', label: 'Notes (optional)' },
          ],
          async (data) => {
            await api(`/api/billing/invoices/${invoice.invoice_id}/payments`, {
              method: 'POST',
              body: data,
            });
            toast('Payment recorded.');
            this.detailsId = invoice.invoice_id;
            await this.render(panel);
          }
        );
      };
    });

    $$('[data-issue]', panel).forEach((button) => {
      button.onclick = async () => {
        try {
          await api(`/api/billing/invoices/${button.dataset.issue}/status`, {
            method: 'PATCH',
            body: { invoice_status: 'ISSUED' },
          });
          toast('Invoice issued.');
          await this.render(panel);
        } catch (error) {
          toast(error.message, true);
        }
      };
    });

    $$('[data-cancel-invoice]', panel).forEach((button) => {
      button.onclick = async () => {
        if (!confirm('Cancel this invoice?')) return;
        try {
          await api(`/api/billing/invoices/${button.dataset.cancelInvoice}/status`, {
            method: 'PATCH',
            body: { invoice_status: 'CANCELLED' },
          });
          toast('Invoice cancelled.');
          await this.render(panel);
        } catch (error) {
          toast(error.message, true);
        }
      };
    });

    $$('[data-delete-invoice]', panel).forEach((button) => {
      button.onclick = async () => {
        if (!confirm('Delete this invoice, its items and payments? Stock will be returned.')) return;
        try {
          await api(`/api/billing/invoices/${button.dataset.deleteInvoice}`, {
            method: 'DELETE',
          });
          toast('Invoice deleted.');
          if (this.detailsId === Number(button.dataset.deleteInvoice)) this.detailsId = null;
          await this.render(panel);
        } catch (error) {
          toast(error.message, true);
        }
      };
    });
  },

  detailsHtml(invoice) {
    return `<div class="card">
      <h2>${esc(invoice.invoice_number)}
        <span class="badge ${String(invoice.payment_status).toLowerCase()}">${esc(
      invoice.payment_status
    )}</span>
      </h2>
      <p class="muted">${esc(invoice.pet_name)} · ${esc(invoice.owner_name)} · ${fmtDate(
      invoice.invoice_date
    )}</p>
      <table>
        <thead><tr><th>Item</th><th>Type</th><th>Qty</th><th>Unit</th><th>Line total</th></tr></thead>
        <tbody>
          ${invoice.items
            .map(
              (item) => `<tr>
                <td>${esc(item.item_name)}</td>
                <td>${esc(item.item_type)}</td>
                <td>${esc(item.quantity)}</td>
                <td>${money(item.unit_price)}</td>
                <td>${money(item.line_total)}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
      <p><strong>Subtotal</strong> ${money(invoice.subtotal)} ·
         <strong>Discount</strong> ${money(invoice.discount)} ·
         <strong>Tax</strong> ${money(invoice.tax)} ·
         <strong>Total</strong> ${money(invoice.total_amount)}</p>
      <p><strong>Paid</strong> ${money(invoice.paid_amount)} ·
         <strong>Remaining</strong> ${money(invoice.remaining_amount)}</p>
      ${
        invoice.payments.length
          ? `<h3>Payments</h3>
             <table>
               <thead><tr><th>Date</th><th>Method</th><th>Amount</th><th>Reference</th></tr></thead>
               <tbody>
                 ${invoice.payments
                   .map(
                     (payment) => `<tr>
                       <td>${fmtDate(payment.payment_date)}</td>
                       <td>${esc(payment.payment_method)}</td>
                       <td>${money(payment.amount)}</td>
                       <td>${esc(payment.transaction_reference || '—')}</td>
                     </tr>`
                   )
                   .join('')}
               </tbody>
             </table>`
          : '<p class="muted">No payments yet.</p>'
      }
    </div>`;
  },
};
