

let trial = async () => {

  let response = await fetch("https://api.chess.com/pub/player/hikaru");

  console.log(response);

}

trial();
