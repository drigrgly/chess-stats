import { Rule } from "../enum/rule";
import { TimeClass } from "../enum/time-class";

export interface Game {
  playerColor: string;
  ruleType: Rule;
  timeClass: TimeClass;
  result: string;
  playerRating: number;
}

