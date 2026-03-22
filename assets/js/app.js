const cl = console.log;

const spinner = document.getElementById('spinner')
const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');
const postContainer = document.getElementById('postContainer')

const BASE_URL = 'https://jsonplaceholder.typicode.com'
const POSTS_URL = `${BASE_URL}/posts`;

function snackBar(msg, icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}



function createPostsCards(arr){
    let result = '';
    for(let i = arr.length-1; i>=0; i--){
        result += `
            <div class="col-md-4 mb-4" id="${arr[i].id}">
                <div class="card h-100">
                    <div class="card-header">
                        <h3>${arr[i].title}</h3>
                    </div>
                    <div class="card-body">
                        <p class="m-0">${arr[i].body} ${arr[i].id}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>
            </div>
        `
    }
    postContainer.innerHTML = result;
}

function makeApiCall(method_name, api_url, msgBody = null, cbFun){
    spinner.classList.remove('d-none');

    fetch(api_url, {
        method: method_name,
        body: msgBody,
        headers: {
           auth : 'token from LS'
        }
    })
    .then(resObj => {
        return resObj.json().then(res => {

            if(resObj.ok){

                if(method_name === "POST"){
                    postForm.reset();
                    cbFun({...JSON.parse(msgBody), id : res.id});
                    spinner.classList.add('d-none');
                    snackBar(`The new post with id ${res.id}, is added successfully`, 'success');
                    return;
                }

                if(method_name === "PATCH"){
                    cbFun(JSON.parse(msgBody));
                    spinner.classList.add('d-none');
                    let UPDATE_ID = localStorage.getItem("EDIT_ID");
                    snackBar(`The post with id ${UPDATE_ID}, is updated successfully !!!`, 'success');
                    return;
                }

                if(method_name === "DELETE"){
                    cbFun();
                    spinner.classList.add('d-none');
                    return;
                }

                cbFun(res);
                spinner.classList.add('d-none');

            } else {
                snackBar(`Something went wrong !!!`);
                spinner.classList.add('d-none');
            }

        })
    })
    .catch(() => {
        snackBar(`Something went wrong !!!`);
        spinner.classList.add('d-none');
    })
}

makeApiCall("GET", POSTS_URL, null, createPostsCards)

function onPostSubmit(eve){
    eve.preventDefault();

    let postObj = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value
    }

    makeApiCall("POST", POSTS_URL, JSON.stringify(postObj), createSinglePostCard)
}

function createSinglePostCard(obj){
    let cell = document.createElement('div')
    cell.className = 'col-md-4 mb-4'
    cell.id = obj.id

    cell.innerHTML = `
        <div class="card h-100">
            <div class="card-header">
                <h3>${obj.title} ${obj.id}</h3>
            </div>
            <div class="card-body">
                <p class="m-0">${obj.body}</p>
            </div>
            <div class="card-footer d-flex justify-content-between">
                <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
            </div>
        </div>
    `

    postContainer.prepend(cell)
}

function onEdit(ele){
    let EDIT_ID = ele.closest('.col-md-4').id
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}`

    localStorage.setItem("EDIT_ID", EDIT_ID)

    makeApiCall("GET", EDIT_URL, null, patchDataInForm)
}

function patchDataInForm(postObj){
    let EDIT_ID = localStorage.getItem("EDIT_ID")

    titleControl.value = postObj.title
    bodyControl.value = postObj.body
    userIdControl.value = postObj.userId

    addPostBtn.classList.add('d-none')
    updatePostBtn.classList.remove('d-none')

    snackBar(`The post with id ${EDIT_ID}, is patched successfully !!!`, 'success')
}

function onPostUpdate(){
    let UPDATE_ID = localStorage.getItem('EDIT_ID')

    let UPDATED_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value,
        ID : UPDATE_ID
    }

    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}`

    makeApiCall("PATCH", UPDATE_URL, JSON.stringify(UPDATED_OBJ), updatePostCard)
}

function updatePostCard(obj){
    postForm.reset()

    let col = document.getElementById(obj.ID)
    col.querySelector('.card-header h3').innerText = obj.title
    col.querySelector(".card-body p").innerText = obj.body 

    updatePostBtn.classList.add('d-none')
    addPostBtn.classList.remove('d-none')
}

function onRemove(ele){
    Swal.fire({
        title: `Do you want to remove this post?`,
        showCancelButton: true,
        confirmButtonText: "Remove",
    }).then((result) => {
        if (result.isConfirmed) {
            let REMOVE_ID = ele.closest('.col-md-4').id
            localStorage.setItem("REMOVE_ID", REMOVE_ID)

            let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}`

            makeApiCall("DELETE", REMOVE_URL, null, removeCardFromUI)
        }
    })
}

function removeCardFromUI(){
    let REMOVE_ID = localStorage.getItem("REMOVE_ID")
    document.getElementById(REMOVE_ID).remove()

    snackBar(`The post with id ${REMOVE_ID}, is removed successfully !!!`, 'success')
}

postForm.addEventListener("submit", onPostSubmit)
updatePostBtn.addEventListener("click", onPostUpdate)
postForm.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){
        e.preventDefault();
    }
})