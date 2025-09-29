// Fake API to get users
const API_URL = 'https://demouserdirectory.tiny.cloud/v1/users';

// Request a list of users from your server that match a search query (required)
const mentions_fetch = async (query, success) => {
  const searchPhrase = query.term.toLowerCase();

  // Use your own logic there
  await fetch(`${API_URL}?q=${encodeURIComponent(searchPhrase)}`)
    .then((response) => response.json())
    .then((users) => success(users.data.map((userInfo) => ({
      id: userInfo.id,
      name: userInfo.name,
      image: userInfo.avatar,
      description: userInfo.custom.role
    }))))
    .catch((error) => console.log(error));
};

// Create a card for a user (optional)
const createCard = (userInfo) => {
  const div = document.createElement('div');
  div.innerHTML = (
    '<div class="card">' +
      '<img class="avatar" src="' + userInfo.image + '">' +
      '<h1>' + userInfo.name + '</h1>' +
      '<p>' + userInfo.description + '</p>' +
    '</div>'
  );
  return div;
};

// Overrides the default logic for inserting the mention into the editor (optional)
const mentions_menu_complete = (editor, userInfo) => {
  const span = editor.getDoc().createElement('span');
  span.className = 'mymention';
  span.setAttribute('data-mention-id', userInfo.id);
  span.appendChild(editor.getDoc().createTextNode('@' + userInfo.name));
  return span;
};

// Enables a hover card to be presented when a user hovers over a mention in TinyMCE (optional)
const mentions_select = async (mention, success) => {
  const id = mention.getAttribute('data-mention-id');
  await fetch(`${API_URL}/${id}`)
    .then((response) => response.json())
    .then((userInfo) => {
      const card = createCard({
        id: userInfo.id,
        name: userInfo.name,
        image: userInfo.avatar,
        description: userInfo.custom.role
      });
      success(card);
    })
    .catch((error) => console.error(error));
};

// Provide an element to present next to the menu item list being hovered (optional)
const mentions_menu_hover = async (userInfo, success) => {
  const card = createCard(userInfo);
  success(card);
};

// Initialize TinyMCE
tinymce.init({
    selector: "textarea#mentions",
    plugins: [
      "mentions", "advlist", "anchor", "autolink", "charmap", "code", "fullscreen", "help", "image", "insertdatetime", "link", "lists", "media", "preview", "searchreplace", "table", "visualblocks", "autoresize"
    ],
    toolbar: "undo redo | styles | bold italic underline strikethrough | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image",
    content_style: '.mymention{ color: gray; }',
    mentions_fetch, // Required
    mentions_item_type: 'profile', //default is name (for users list)
    mentions_menu_complete,
    mentions_selector: '.mymention', // Provide a custom CSS selector that should match the element created using mentions_menu_complete
    mentions_select,
    mentions_menu_hover
});
