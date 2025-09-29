const API_URL = 'https://demouserdirectory.tiny.cloud/v1/users';
let model;

// Fetching the model before initializing TinyMCE
(async function () {

  // Fetching the model
  try {
    const response = await fetch('model.json');

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    model = await response.json();

  } catch (error) {
    console.error('Error fetching JSON:', error);
  }

  // Initializing TinyMCE
  tinymce.init({
    selector: 'textarea#suggestededits',
    height: 500,
    plugins: 'suggestededits advlist anchor autolink code charmap emoticons fullscreen help image link lists media preview searchreplace table',
    toolbar: 'undo redo | suggestededits | styles fontsizeinput | bold italic | align bullist numlist | table link image | code',
    content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:16px }',

    suggestededits_model: model,
    suggestededits_access: 'full', //feedback, read, none
    suggestededits_content: 'html',

    user_id: 'kai-nakamura',
    fetch_users: (userIds) => Promise.all(userIds
      .map((userId) =>
        fetch(`${API_URL}/${userId}`)
          .then((response) => response.json())
          .catch(() => ({ id: userId })))),
  });

})();