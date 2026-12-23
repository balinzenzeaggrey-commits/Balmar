(function () {
  const client = window.BalmartSupabase;
  const $ = (id) => document.getElementById(id);
  const applicationForm = $("sellerApplicationForm");
  const listingForm = $("marketplaceListingForm");
  const statusBox = $("sellerStatus");
  const applicationSection = $("sellerApplicationSection");
  const listingSection = $("listingSection");

  if (!client || (!applicationForm && !listingForm)) return;

  const showMessage = (node, message, error = false) => {
    if (!node) return;
    node.textContent = message;
    node.classList.toggle("error", error);
    node.classList.toggle("success", !error);
  };
  const safeFileName = (name) => name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  const setBusy = (form, busy, label) => {
    const button = form.querySelector('button[type="submit"]');
    if (!button) return;
    if (busy) {
      button.dataset.originalText = button.textContent;
      button.disabled = true;
      button.textContent = label;
    } else {
      button.disabled = false;
      button.textContent = button.dataset.originalText || "Submit";
    }
  };
  const showSignInPrompt = () => {
    if (applicationSection) applicationSection.hidden = true;
    if (listingSection) listingSection.hidden = true;
    if (!statusBox) return;
    statusBox.classList.remove("error");
    statusBox.classList.add("success");
    statusBox.replaceChildren(document.createTextNode("Please sign in to your Balmart account before applying to sell. "));
    const link = document.createElement("a");
    link.href = "profile.html#profileSignInForm";
    link.textContent = "Sign in here";
    link.style.fontWeight = "800";
    link.style.textDecoration = "underline";
    statusBox.appendChild(link);
  };

  async function start() {
    const { data: { user }, error } = await client.auth.getUser();
    if (error) throw error;
    if (!user) {
      showSignInPrompt();
      return;
    }

    const { data: applications, error: applicationError } = await client
      .from("seller_applications")
      .select("id, seller_type, full_name, phone, email, location, business_name, business_category, description, status, admin_notes, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1);
    if (applicationError) throw applicationError;

    const application = applications && applications[0];
    if (application) {
      showMessage(statusBox, "Seller application status: " + application.status.replaceAll("_", " ") +
        (application.admin_notes ? ". Review note: " + application.admin_notes : ""));
      if (application.status === "approved") {
        applicationSection.hidden = true;
        listingSection.hidden = false;
        listingForm.dataset.applicationId = application.id;
        const phone = listingForm.elements.namedItem("contact_phone");
        if (phone) phone.value = application.phone || "";
        await loadMyListings(user.id);
        return;
      }
      if (application.status === "pending" || application.status === "rejected") {
        applicationSection.hidden = true;
        listingSection.hidden = true;
        if (application.status === "rejected") showMessage(statusBox, "Your seller application was not approved. Please contact Balmart Support before applying again.", true);
        return;
      }
      if (application.status === "corrections_required") {
        applicationForm.elements.namedItem("seller_type").value = application.seller_type || "Individual";
        applicationForm.elements.namedItem("full_name").value = application.full_name || "";
        applicationForm.elements.namedItem("phone").value = application.phone || "";
        applicationForm.elements.namedItem("location").value = application.location || "";
        applicationForm.elements.namedItem("business_name").value = application.business_name || "";
        applicationForm.elements.namedItem("business_category").value = application.business_category || "";
        applicationForm.elements.namedItem("description").value = application.description || "";
      }
    }
    applicationSection.hidden = false;
    listingSection.hidden = true;
  }

  if (applicationForm) {
    applicationForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const { data: { user }, error: userError } = await client.auth.getUser();
      if (userError || !user) {
        showSignInPrompt();
        return;
      }
      const data = new FormData(applicationForm);
      const documentFile = data.get("identity_document");
      if (!(documentFile instanceof File) || !documentFile.size) {
        showMessage(statusBox, "Please attach an identity document to continue.", true);
        return;
      }
      if (documentFile.size > 8 * 1024 * 1024) {
        showMessage(statusBox, "Your identity document must be 8 MB or smaller.", true);
        return;
      }
      if (!["image/jpeg", "image/png", "application/pdf"].includes(documentFile.type)) {
        showMessage(statusBox, "Use a JPG, PNG or PDF identity document.", true);
        return;
      }

      const applicationData = {
        user_id: user.id,
        seller_type: String(data.get("seller_type") || "Individual"),
        full_name: String(data.get("full_name") || "").trim(),
        phone: String(data.get("phone") || "").trim(),
        email: user.email || null,
        location: String(data.get("location") || "").trim(),
        business_name: String(data.get("business_name") || "").trim() || null,
        business_category: String(data.get("business_category") || "").trim() || null,
        description: String(data.get("description") || "").trim() || null,
        status: "pending"
      };

      setBusy(applicationForm, true, "Submitting application…");
      showMessage(statusBox, "Saving your seller application…");
      try {
        const { data: saved, error: saveError } = await client
          .from("seller_applications").insert(applicationData).select("id").single();
        if (saveError) throw saveError;

        const path = user.id + "/" + saved.id + "/" + Date.now() + "-" + safeFileName(documentFile.name);
        const { error: uploadError } = await client.storage.from("balmart-identity-documents")
          .upload(path, documentFile, { contentType: documentFile.type, upsert: false });
        if (uploadError) {
          showMessage(statusBox, "Your application was saved, but the identity document upload failed: " + uploadError.message + ". Please contact Balmart Support with application reference " + saved.id + ".", true);
          return;
        }

        const { error: documentError } = await client.from("verification_documents").insert({
          application_id: saved.id,
          user_id: user.id,
          document_type: String(data.get("document_type") || "national_id"),
          storage_path: path
        });
        if (documentError) {
          showMessage(statusBox, "Your application and document were uploaded, but the verification record could not be saved: " + documentError.message + ". Please contact Balmart Support with reference " + saved.id + ".", true);
          return;
        }
        applicationSection.hidden = true;
        showMessage(statusBox, "Your seller application and identity document have been submitted successfully. Your application is now pending review. You can return here to check its status.");
      } catch (error) {
        showMessage(statusBox, "We could not submit your application: " + (error.message || "Unknown error"), true);
      } finally {
        setBusy(applicationForm, false);
      }
    });
  }

  async function loadMyListings(userId) {
    const target = $("myListings");
    if (!target) return;
    const { data, error } = await client.from("marketplace_listings")
      .select("id, title, price, location, status, created_at")
      .eq("seller_id", userId).order("created_at", { ascending: false });
    if (error) {
      target.textContent = "Unable to load your listings: " + error.message;
      return;
    }
    if (!data || !data.length) {
      target.textContent = "You have not submitted any listings yet.";
      return;
    }
    target.replaceChildren();
    data.forEach((item) => {
      const row = document.createElement("article");
      row.className = "seller-listing-row";
      const titleLink = document.createElement("a");
      titleLink.href = "manage-listing.html?id=" + encodeURIComponent(item.id);
      titleLink.className = "seller-listing-open";
      titleLink.textContent = item.title;
      titleLink.setAttribute("aria-label", "Open and manage " + item.title);
      const price = document.createElement("span");
      price.textContent = item.price == null ? "Quote on request" : "UGX " + Number(item.price).toLocaleString("en-UG");
      const status = document.createElement("small");
      status.textContent = String(item.status || "pending").replaceAll("_", " ");
      row.append(titleLink, price, status);

      if (item.status === "active" || item.status === "closed") {
        const action = document.createElement("button");
        action.type = "button";
        action.className = "profile-secondary-button";
        action.textContent = item.status === "active" ? "Close listing" : "Reopen listing";
        action.addEventListener("click", async () => {
          const nextStatus = item.status === "active" ? "closed" : "active";
          const prompt = nextStatus === "closed"
            ? "Close this listing? Buyers will no longer be able to find it."
            : "Reopen this listing? It will be available to buyers again.";
          if (!window.confirm(prompt)) return;
          action.disabled = true;
          action.textContent = nextStatus === "closed" ? "Closing…" : "Reopening…";
          try {
            const { data: updated, error: updateError } = await client
              .from("marketplace_listings")
              .update({ status: nextStatus })
              .eq("id", item.id)
              .eq("seller_id", userId)
              .eq("status", item.status)
              .select("id, status")
              .maybeSingle();
            if (updateError) throw updateError;
            if (!updated) throw new Error("This listing could not be changed. Refresh the page and try again.");
            showMessage($("listingMessage"), nextStatus === "closed"
              ? "Your listing is now closed. You can reopen it whenever you are ready."
              : "Your listing has been reopened.");
            await loadMyListings(userId);
          } catch (updateError) {
            showMessage($("listingMessage"), updateError.message || "Unable to update this listing.", true);
            action.disabled = false;
            action.textContent = item.status === "active" ? "Close listing" : "Reopen listing";
          }
        });
        row.append(action);
      }
      target.append(row);
    });
  }

  if (listingForm) {
    listingForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const { data: { user }, error: userError } = await client.auth.getUser();
      if (userError || !user) {
        showSignInPrompt();
        return;
      }
      const data = new FormData(listingForm);
      const files = Array.from(listingForm.elements.namedItem("product_images").files || []);
      if (files.length < 1 || files.length > 5) {
        showMessage($("listingMessage"), "Add between 1 and 5 product photos.", true);
        return;
      }
      if (files.some(file => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 6 * 1024 * 1024)) {
        showMessage($("listingMessage"), "Each photo must be JPG, PNG or WebP and no larger than 6 MB.", true);
        return;
      }

      setBusy(listingForm, true, "Uploading listing…");
      showMessage($("listingMessage"), "Uploading your product photos…");
      try {
        const imageUrls = [];
        for (const file of files) {
          const randomId = window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2);
          const path = user.id + "/" + randomId + "-" + safeFileName(file.name);
          const { error: uploadError } = await client.storage.from("balmart-product-images")
            .upload(path, file, { contentType: file.type, upsert: false });
          if (uploadError) throw uploadError;
          const { data: publicUrl } = client.storage.from("balmart-product-images").getPublicUrl(path);
          imageUrls.push(publicUrl.publicUrl);
        }

        const rawPrice = String(data.get("price") || "").trim();
        const listing = {
          seller_id: user.id,
          seller_application_id: listingForm.dataset.applicationId,
          title: String(data.get("title") || "").trim(),
          description: String(data.get("description") || "").trim(),
          category: String(data.get("category") || "").trim(),
          price: rawPrice ? Number(rawPrice) : null,
          location: String(data.get("location") || "").trim(),
          contact_phone: String(data.get("contact_phone") || "").trim(),
          image_urls: imageUrls,
          status: "pending"
        };
        const { error: insertError } = await client.from("marketplace_listings").insert(listing);
        if (insertError) throw insertError;
        listingForm.reset();
        showMessage($("listingMessage"), "Your listing has been submitted for review. It will appear on Balmart after approval.");
        await loadMyListings(user.id);
      } catch (error) {
        showMessage($("listingMessage"), "We could not submit your listing: " + (error.message || "Unknown error"), true);
      } finally {
        setBusy(listingForm, false);
      }
    });
  }

  start().catch((error) => showMessage(statusBox, "Unable to open the seller workspace: " + (error.message || "Unknown error"), true));
})();