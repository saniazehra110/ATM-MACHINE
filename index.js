let balance = Number(localStorage.getItem("balance")) || 5000;
let loggedIn = false;

function login(){
    let pin = document.getElementById("pin").value;
    if(pin === "12345"){
        loggedIn = true;
        document.getElementById("msg").innerText =  "loggin successfully";

setTimeout(() => {
    document.getElementById("msg").innerText = "";
}, 2000);

        document.getElementById("atmFeatures").style.display = "block";

        document.getElementById("loginBox").style.display =
"none";
        
    }else{
        document.getElementById("msg").innerText = "wrong pin"
    }
}

function checkBalance(){

    if(!loggedIn){
        document.getElementById("msg").innerText = "Please login first";
        return;
    }

    document.getElementById("atmFeatures").style.display = "none";
    document.getElementById("balanceBox").style.display = "block";

    document.getElementById("balanceText").innerText = balance;
}



function deposit (){
 
        
    if(loggedIn){

        document.getElementById("atmFeatures").style.display =
        "none";

        document.getElementById("depositBox").style.display =
        "block";

    }else{

        document.getElementById("msg").innerText =
        "Please login first";

    }
}



function addDepositNumber(num){
document.getElementById("depositAmount").value += num;
}

function clearDeposit(){
    document.getElementById("depositAmount").value = "";
}


   function submitDeposit(){

    let amount =
   Number(document.getElementById("depositAmount").value) || 0;

      if (!loggedIn) {
        document.getElementById("msg").innerText = "Please login first";
        return;
    }


    if (amount <= 0 || isNaN(amount)) {
        document.getElementById("msg").innerText = "Enter valid amount";
        return;
    }



        balance = balance + amount;

        localStorage.setItem("balance", balance);

        document.getElementById("msg").innerText =
        "Deposit successful. New Balance is: " + balance;
        document.getElementById("depositAmount").value = "";

}






function backToMenu(){

    document.getElementById("withdrawBox").style.display =
    "none";
    document.getElementById("depositBox").style.display = "none";
       document.getElementById("transferBox").style.display = "none";

    document.getElementById("atmFeatures").style.display =
    "block";

    document.getElementById("depositAmount").value = "";

      document.getElementById("balanceBox").style.display = "none";

         document.getElementById("msg").innerText = "";

}


function addNumber(num){
    document.getElementById("pin").value += num;
}

function clearPin(){

    document.getElementById("pin").value = "";

}


  function   transferCash(){

    if(loggedIn){
let amount = +prompt("Enter Transfer Amount");
if (amount <= balance){
    balance = balance - amount;

    localStorage.setItem("balance", balance);

    document.getElementById("msg").innerText =
     "Transfer Successful. Remaining Balance is" + balance;

}else{
    document.getElementById("msg").innerText = "Insufficient Balance";
}
    }else{
        document.getElementById("msg").innerText = "Please login first";
    }
  }



    function logout (){
        loggedIn = false;
        document.getElementById("msg").innerText = "Logged Out Successfully";
    }
////////////////////////withdraw

function withdraw(){

    if(loggedIn){

        document.getElementById("atmFeatures").style.display =
        "none";

        document.getElementById("withdrawBox").style.display =
        "block";

    }else{

        document.getElementById("msg").innerText =
        "Please login first";

    }

}


   function submitWithdraw(){

    let amount =
   Number(document.getElementById("withdrawAmount").value);

    if(amount <= balance){

        balance = balance - amount;

        localStorage.setItem("balance", balance);

        document.getElementById("msg").innerText =
        "Remaining Balance is: " + balance;

    }else{

        document.getElementById("msg").innerText =
        "Insufficient Balance";

    }

    document.getElementById("withdrawAmount").value = "";
document.getElementById("withdrawBox").style.display =
"none";
document.getElementById("atmFeatures").style.display = "block";
}




function addWithdrawNumber(num){
document.getElementById("withdrawAmount").value += num;
}

function clearWithdraw(){
    document.getElementById("withdrawAmount").value = "";
}

//////////////////////////////transferCash

function transferCash(){

    if(loggedIn){

        document.getElementById("atmFeatures").style.display = "none";
        document.getElementById("transferBox").style.display = "block";

    }else{

        document.getElementById("msg").innerText = "Please login first";
    }
}

function addTransferNumber(num){
    document.getElementById("transferAmount").value += num;
}

function clearTransfer(){
    document.getElementById("transferAmount").value = "";
}

function submitTransfer(){

    let amount = Number(document.getElementById("transferAmount").value);

    if(!loggedIn){
        document.getElementById("msg").innerText = "Please login first";
        return;
    }

    if(amount <= 0 || isNaN(amount)){
        document.getElementById("msg").innerText = "Enter valid amount";
        return;
    }

    if(amount <= balance){

        balance = balance - amount;

        localStorage.setItem("balance", balance);

        document.getElementById("msg").innerText =
        "Transfer Successful. Remaining Balance: " + balance;

        document.getElementById("transferAmount").value = "";

    }else{

        document.getElementById("msg").innerText =
        "Insufficient Balance";
    }
}






function checkBalance (){
if(loggedIn){
document.getElementById("msg").innerText = "your balance is:" + balance;
}else{
    document.getElementById("msg").innerText = "pleace login first"
}
}

function checkBalance(){

    if(!loggedIn){
        document.getElementById("msg").innerText = "Please login first";
        return;
    }

    document.getElementById("atmFeatures").style.display = "none";
    document.getElementById("balanceBox").style.display = "block";

    document.getElementById("balanceText").innerText = balance;
}