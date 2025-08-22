const btn = document.querySelector("#getUser");
const info = document.querySelector("#userInfo");


btn.addEventListener('click' , () => {
    fetch("https://randomuser.me/api/")
    .then(res => res.json())
    .then(data => {
    const user = data.results[0];
          userInfo.innerHTML = `
            <h2>${user.name.first} ${user.name.last}</h2>
            <p>Email: ${user.email}</p>
            <p>Phone: ${user.phone}</p>
            <img src="${user.picture.large}" alt="profile"/>
          `;
        })
        .catch(err => console.error(err));
    });


