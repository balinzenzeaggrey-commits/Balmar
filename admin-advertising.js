(() => {
  const db = window.BalmartAdminDB;
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = value => 'UGX ' + Number(value || 0).toLocaleString('en-UG');
  const date = value => value ? new Date(value).toLocaleString() : 'Not set';
  const safeUrl = value => {
    if (!value) return '';
    try { const u = new URL(value); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; }
  };
  let campaigns = [];

  function addInterface() {
    const nav = $('adminNav');
    if (!nav || $('view-advertising')) return;
    const anchor = nav.querySelector('[data-view="settings"]');
    const button = document.createElement('button');
    button.className = 'nav-item';
    button.dataset.view = 'advertising';
    button.innerHTML = '▧ <span>Advertising</span>';
    nav.insertBefore(button, anchor || null);

    const section = document.createElement('section');
    section.id = 'view-advertising';
    section.className = 'view';
    section.hidden = true;
    section.innerHTML = `
      <div class="view-intro">Manage companies advertising on Balmart. Record bookings, verify payments, approve creatives and control campaign dates.</div>
      <div class="ad-stats">
        <article class="stat-card"><span>Campaigns</span><strong id="adTotal">—</strong><small>All records</small></article>
        <article class="stat-card"><span>Awaiting approval</span><strong id="adPending">—</strong><small>Review queue</small></article>
        <article class="stat-card"><span>Running campaigns</span><strong id="adRunning">—</strong><small>Approved and paid</small></article>
        <article class="stat-card"><span>Paid bookings</span><strong id="adRevenue">—</strong><small>Recorded payments</small></article>
      </div>
      <div class="ad-layout">
        <form id="adCampaignForm" class="panel settings-form ad-form">
          <h2>Register an advertiser / campaign</h2>
          <p class="muted">Use this form when a company contacts Balmart to book an advert. Campaigns start as drafts and are never published automatically.</p>
          <div class="ad-fields">
            <label>Company / advertiser name<input id="adAdvertiser" required maxlength="120"></label>
            <label>Contact email<input id="adEmail" type="email"></label>
            <label>Contact phone<input id="adPhone" type="tel"></label>
            <label>Advertising package<select id="adPackage"><option>Homepage feature</option><option>Category placement</option><option>Search placement</option><option>Sitewide banner</option><option>Custom campaign</option></select></label>
            <label>Placement<select id="adPlacement" required><option value="homepage">Homepage</option><option value="category">Category pages</option><option value="search">Search results</option><option value="listing_detail">Listing detail pages</option><option value="sitewide">Sitewide</option></select></label>
            <label>Agreed price (UGX)<input id="adAmount" type="number" min="0" step="1000" value="0" required></label>
            <label class="ad-wide">Advert headline<input id="adHeadline" required maxlength="120"></label>
            <label class="ad-wide">Short advert text<textarea id="adBody" rows="3" maxlength="500" placeholder="A short, accurate description of the advertiser's offer"></textarea></label>
            <label class="ad-wide">Image URL<input id="adImage" type="url" placeholder="https://..."></label>
            <label class="ad-wide">Destination URL<input id="adDestination" type="url" placeholder="https://advertiser.example"></label>
            <label>Campaign starts<input id="adStart" type="datetime-local" required></label>
            <label>Campaign ends<input id="adEnd" type="datetime-local" required></label>
            <label>Payment status<select id="adPayment"><option value="unpaid">Unpaid</option><option value="paid">Paid — verified by Balmart</option></select></label>
            <label>Initial status<select id="adStatus"><option value="draft">Draft</option><option value="pending_review">Pending review</option></select></label>
            <label class="ad-wide">Internal admin notes<textarea id="adNotes" rows="2" maxlength="2000"></textarea></label>
          </div>
          <button class="primary" type="submit">Save campaign</button>
          <p id="adFormMessage" class="message" role="status"></p>
        </form>
        <aside class="panel ad-rules"><h2>Publishing checklist</h2><ul><li>Confirm the advertiser and contact details.</li><li>Check the image, headline and destination link.</li><li>Record payment only after it has actually been received.</li><li>Approve only after the advert passes review.</li><li>Only approved, paid campaigns within their dates can be served publicly.</li></ul><p class="muted">All adverts must be clearly labelled “Sponsored” on the marketplace.</p></aside>
      </div>
      <section class="panel ad-list-panel">
        <div class="panel-head"><h2>Advertisers and campaigns</h2><button class="text-button" id="adRefresh" type="button">Refresh list ↻</button></div>
        <div class="toolbar"><input id="adSearch" placeholder="Search advertiser or campaign"><select id="adFilter"><option value="all">All campaign statuses</option><option value="draft">Draft</option><option value="pending_review">Pending review</option><option value="approved">Approved</option><option value="paused">Paused</option><option value="rejected">Rejected</option><option value="completed">Completed</option></select><select id="adPaymentFilter"><option value="all">All payments</option><option value="unpaid">Unpaid</option><option value="paid">Paid</option><option value="refunded">Refunded</option></select></div>
        <div id="adCampaignTable" class="table-wrap">Loading campaigns…</div>
      </section>`;
    $('adminApp').querySelector('.main-area').insertBefore(section, $('adminApp').querySelector('.admin-footer'));
    nav.addEventListener('click', event => {
      const item = event.target.closest('[data-view="advertising"]');
      if (!item) return;
      $('pageTitle').textContent = 'Advertising management';
      if (!['super_admin','admin'].includes(window.balmartAdminRole)) {
        $('adCampaignTable').textContent = 'Only Balmart administrators can manage advertising campaigns.';
        return;
      }
      loadCampaigns();
    });
    $('adCampaignForm').addEventListener('submit', saveCampaign);
    $('adRefresh').addEventListener('click', loadCampaigns);
    $('adSearch').addEventListener('input', renderCampaigns);
    $('adFilter').addEventListener('change', renderCampaigns);
    $('adPaymentFilter').addEventListener('change', renderCampaigns);
    $('adCampaignTable').addEventListener('click', campaignAction);
  }

  async function audit(action, id, details = {}) {
    const { data } = await db.auth.getUser();
    if (data.user) await db.from('admin_activity_log').insert({
      actor_id: data.user.id, action, target_table: 'advertising_campaigns',
      target_id: id ? String(id) : null, details
    });
  }

  async function saveCampaign(event) {
    event.preventDefault();
    const message = $('adFormMessage');
    message.textContent = 'Saving campaign…';
    const start = new Date($('adStart').value);
    const end = new Date($('adEnd').value);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
      message.textContent = 'Choose a valid end date and time after the start.';
      return;
    }
    const image = $('adImage').value.trim();
    const destination = $('adDestination').value.trim();
    if (image && !safeUrl(image)) { message.textContent = 'Image URL must be a valid HTTP or HTTPS link.'; return; }
    if (destination && !safeUrl(destination)) { message.textContent = 'Destination URL must be a valid HTTP or HTTPS link.'; return; }
    const { data: userData } = await db.auth.getUser();
    const row = {
      advertiser_name: $('adAdvertiser').value.trim(),
      contact_email: $('adEmail').value.trim() || null,
      contact_phone: $('adPhone').value.trim() || null,
      package_name: $('adPackage').value,
      placement: $('adPlacement').value,
      amount_ugx: Number($('adAmount').value || 0),
      headline: $('adHeadline').value.trim(),
      body: $('adBody').value.trim(),
      image_url: image || null,
      destination_url: destination || null,
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
      payment_status: $('adPayment').value,
      status: $('adStatus').value,
      admin_notes: $('adNotes').value.trim(),
      created_by: userData.user?.id || null,
      updated_at: new Date().toISOString()
    };
    const { data, error } = await db.from('advertising_campaigns').insert(row).select('id').single();
    if (error) { message.textContent = 'Could not save: ' + error.message; return; }
    await audit('create_advertising_campaign', data.id, { advertiser_name: row.advertiser_name, status: row.status, payment_status: row.payment_status });
    $('adCampaignForm').reset();
    $('adAmount').value = '0';
    message.textContent = 'Campaign saved. It will not appear publicly until approved, paid and within its schedule.';
    await loadCampaigns();
  }

  async function loadCampaigns() {
    const target = $('adCampaignTable');
    target.textContent = 'Loading campaigns…';
    const { data, error } = await db.from('advertising_campaigns')
      .select('id,advertiser_name,contact_email,contact_phone,package_name,placement,headline,body,image_url,destination_url,amount_ugx,payment_status,status,starts_at,ends_at,admin_notes,impressions,clicks,created_at')
      .order('created_at', { ascending: false }).limit(300);
    if (error) { target.textContent = 'Could not load advertising campaigns: ' + error.message; return; }
    campaigns = data || [];
    const paid = campaigns.filter(x => x.payment_status === 'paid').reduce((sum,x) => sum + Number(x.amount_ugx || 0), 0);
    $('adTotal').textContent = campaigns.length;
    $('adPending').textContent = campaigns.filter(x => x.status === 'pending_review').length;
    $('adRunning').textContent = campaigns.filter(x => x.status === 'approved' && x.payment_status === 'paid' && x.starts_at && new Date(x.starts_at) <= new Date() && x.ends_at && new Date(x.ends_at) > new Date()).length;
    $('adRevenue').textContent = money(paid);
    renderCampaigns();
  }

  function renderCampaigns() {
    const search = ($('adSearch')?.value || '').trim().toLowerCase();
    const status = $('adFilter')?.value || 'all';
    const payment = $('adPaymentFilter')?.value || 'all';
    const rows = campaigns.filter(x =>
      (status === 'all' || x.status === status) &&
      (payment === 'all' || x.payment_status === payment) &&
      (!search || [x.advertiser_name,x.headline,x.contact_email,x.contact_phone].join(' ').toLowerCase().includes(search))
    );
    $('adCampaignTable').innerHTML = rows.length ? `
      <table class="data-table ad-table"><thead><tr><th>Advertiser / creative</th><th>Placement</th><th>Price / payment</th><th>Schedule</th><th>Performance</th><th>Status / actions</th></tr></thead><tbody>
      ${rows.map(x => {
        const image = safeUrl(x.image_url);
        const destination = safeUrl(x.destination_url);
        const approved = x.status === 'approved';
        const paid = x.payment_status === 'paid';
        const publishReady = paid && x.starts_at && x.ends_at && new Date(x.ends_at) > new Date(x.starts_at);
        return `<tr>
          <td>${image ? '<img class="ad-thumb" src="'+esc(image)+'" alt="Advert creative">' : '<span class="ad-no-image">No image</span>'}<b>${esc(x.advertiser_name)}</b><span class="subline">${esc(x.headline)}</span><span class="subline">${esc(x.contact_email || x.contact_phone || 'No contact recorded')}</span>${destination ? '<a class="ad-link" href="'+esc(destination)+'" target="_blank" rel="noopener noreferrer">Open destination ↗</a>' : ''}</td>
          <td>${esc(x.package_name)}<span class="subline">${esc(x.placement.replaceAll('_',' '))}</span></td>
          <td><b>${money(x.amount_ugx)}</b><span class="subline">${esc(x.payment_status)}</span></td>
          <td><span class="subline">From: ${esc(date(x.starts_at))}</span><span class="subline">To: ${esc(date(x.ends_at))}</span></td>
          <td><b>${Number(x.impressions||0).toLocaleString()}</b><span class="subline">impressions</span><b>${Number(x.clicks||0).toLocaleString()}</b><span class="subline">clicks</span></td>
          <td><span class="pill ${esc(x.status)}">${esc(x.status.replaceAll('_',' '))}</span><div class="actions ad-actions">
            ${paid ? '<button class="small-btn" data-action="unpay" data-id="'+x.id+'">Mark unpaid</button>' : '<button class="small-btn" data-action="pay" data-id="'+x.id+'">Confirm payment</button>'}
            ${!approved ? '<button class="small-btn approve" data-action="approve" data-id="'+x.id+'" '+(!publishReady?'disabled title="Record payment and valid campaign dates first"':'')+'>Approve</button>' : '<button class="small-btn" data-action="pause" data-id="'+x.id+'">Pause</button>'}
            ${x.status === 'paused' ? '<button class="small-btn approve" data-action="resume" data-id="'+x.id+'" '+(!publishReady?'disabled':'')+'>Resume</button>' : ''}
            ${!['rejected','completed'].includes(x.status) ? '<button class="small-btn reject" data-action="reject" data-id="'+x.id+'">Reject</button>' : ''}
            ${x.status === 'draft' ? '<button class="small-btn reject" data-action="delete" data-id="'+x.id+'">Delete draft</button>' : ''}
          </div></td>
        </tr>`;
      }).join('')}
      </tbody></table>` : '<p class="empty">No advertising campaigns match this filter. Add a company booking using the form above.</p>';
  }

  async function campaignAction(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const item = campaigns.find(x => x.id === button.dataset.id);
    if (!item) return;
    const action = button.dataset.action;
    if (action === 'delete' && !confirm('Delete this draft campaign?')) return;
    let values = { updated_at: new Date().toISOString() };
    if (action === 'pay') values.payment_status = 'paid';
    else if (action === 'unpay') values.payment_status = 'unpaid';
    else if (action === 'approve' || action === 'resume') {
      if (item.payment_status !== 'paid' || !item.starts_at || !item.ends_at || new Date(item.ends_at) <= new Date(item.starts_at)) {
        alert('Verify payment and valid start/end dates before approval.'); return;
      }
      values.status = 'approved';
    } else if (action === 'pause') values.status = 'paused';
    else if (action === 'reject') values.status = 'rejected';
    else if (action === 'delete') {
      const { error } = await db.from('advertising_campaigns').delete().eq('id', item.id).eq('status','draft');
      if (error) { alert('Delete failed: ' + error.message); return; }
      await audit('delete_advertising_campaign', item.id, { advertiser_name: item.advertiser_name });
      await loadCampaigns(); return;
    }
    const { error } = await db.from('advertising_campaigns').update(values).eq('id', item.id);
    if (error) { alert('Update failed: ' + error.message); return; }
    await audit('update_advertising_campaign', item.id, values);
    await loadCampaigns();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addInterface);
  else addInterface();
})();