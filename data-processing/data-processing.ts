import { Game } from "./model/game";
import { Player } from "./model/player";
import * as d3 from "d3";

let getGameStats = async () => {
  const playerName = "hikaru"
  let results = await fetch(`https://api.chess.com/pub/player/${playerName}/games/archives`);

  // An array of urls, each one representing a specific month
  let archives: string[] = (await results.json())["archives"]; // <- slice for testing, so we don't iterate over everything

  // Group the urls by year and month for easier data insertion

  // Format the urls for grouping
  let formattedArchives = archives.map(url => {
  let helper = url.split("/")
    return {
      url: url,
      year: helper[helper.length - 2],
      month: helper[helper.length - 1]
    }
  })

  let archivedByYear = d3.group(formattedArchives, (arch: any) => arch.year);

  const player = new Player({name: playerName});
  let timeClasses = ["daily", "rapid", "blitz", "bullet"];

  // Initialize the time classes
  timeClasses.forEach(timeClass => {
    player.wins.set(timeClass, {all: {white: 0,black: 0}, years: new Map()});
    player.losses.set(timeClass, {all: {white: 0,black: 0}, years: new Map()});
  })

  // Player name url extractor regex
  const regex = /\/([^\/]*)$/;

  for (let year of archivedByYear.keys()) {
    console.log("Analyzing year: " + year)
    let yearArchive = archivedByYear.get(year);

    // Initialize the years
    timeClasses.forEach(timeClass => {
      player.wins.get(timeClass)?.years.set(year,{all: {white: 0, black: 0}, months: new Map()});
      player.losses.get(timeClass)?.years.set(year,{all: {white: 0, black: 0}, months: new Map()});
    })

    for (let monthArchive of yearArchive) {
      console.log("Analyzing month: " + monthArchive.month)

      // Initialize the months
      timeClasses.forEach(timeClass => {
        player.wins.get(timeClass)?.years.get(year)?.months.set(monthArchive.month, {white: 0, black: 0});
        player.losses.get(timeClass)?.years.get(year)?.months.set(monthArchive.month, {white: 0, black: 0});
      })

      let gamesResponse = await fetch(monthArchive.url);
      let games = (await gamesResponse.json())["games"];

      for (let game of games) {
        let resultWhite = regex.exec(game.white["@id"]);
        let playerWhite = resultWhite ? resultWhite[1] : null;

        let isPlayerWhite = (playerWhite !== null && playerWhite == playerName);

        let currentGameColor: "white" | "black" = isPlayerWhite ? "white" : "black";
        let currentGamePlayer = isPlayerWhite ? game.white : game.black;

        // Only count lost or resigned as a loss, stalemates etc don't count into the statistics
        let winsOrLosses: "wins" | "losses" | null = currentGamePlayer.result == "win" ? "wins"
                                                    : (currentGamePlayer.result == "lost" || currentGamePlayer.result == "resigned")
                                                    ? "losses" : null;

        if (winsOrLosses != null) {
          player[winsOrLosses].get(game.time_class)!.years.get(year)!.months.get(monthArchive.month)![currentGameColor] += 1;
          player[winsOrLosses].get(game.time_class)!.years.get(year)!.all[currentGameColor] += 1;
          player[winsOrLosses].get(game.time_class)!.all[currentGameColor] += 1;
        } 
      }

    } // /month
  } // /years

  player.save();
}

getGameStats();
