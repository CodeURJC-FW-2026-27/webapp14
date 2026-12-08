async function validateFormBrand(event) {
 event.preventDefault(); 
 const formData = new FormData(document.getElementById("formCreator"));
 const response = await fetch(`/createElement`, {
 method: "POST",
 body: formData,
 });

 const result = await response.json();

 if (!result.valid) {
    for (const container in result.messages) {
    const message =  document.getElementById(container);
    message.innerHTML = "";
    if (result.messages[container].length !== 0) {
        message.innerHTML +='<div class="text-danger small mt-1" color="red">';
 
    for (let i = 0; i < result.messages[container].length; i++) {
       
        message.innerHTML += "<p>" + result.messages[container][i]  + "</p>";
        
    }
    message.innerHTML += "</div>";
    }
   
 }
 }else{

 }
 
}