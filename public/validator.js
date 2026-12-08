async function validateFormBrand(event) {
 event.preventDefault();
 let isOk = false; 
 const formData = new FormData(event.target);
 const response = await fetch(`/createElement`, {
 method: "POST",
 body: formData,
 });

 const result = await response.json();
 for (const container in result.messages) {
    const message =  document.getElementById(container);
    message.innerHTML =' <div class="alert alert-danger" role="alert">';
 
    for (let i = 0; i < result.messages[container].length; i++) {
       
        message.innerHTML += "<p>" + result.messages[container][i]  + "</p>";
        
    }
    message.innerHTML += "</div>";
 }

 
 

}