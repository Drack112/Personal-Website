export interface Line {
  who: 'V' | 'DOOR'
  text: string
}

const v = (text: string): Line => ({ who: 'V', text })
const door = (text: string): Line => ({ who: 'DOOR', text })

export const opening = v('So many doors. One joke.')
export const hot = v('Too hot. Need oil.')
export const sunny = v('Ugh. Daylight.')

/** what is said on arrival, after each of the three knocks, and on the way in */
export const jokes: Line[][] = [
  [v('Knock knock.'), door("Who's there?"), v('V.'), door('V who?'), v('V-ery sorry about your door.')],
  [door('Nobody is home!'), v('Nobody who?'), door('...we did not rehearse this part.'), v('I did.'), v('Tough crowd.')],
  [
    door('This one is three meters thick!'),
    v('Was.'),
    door('Can we finish the gin rummy first?'),
    v('Deal me in.'),
    v('I fold. Mostly doors.'),
  ],
  [v('Knock knock.'), door('We moved!'), v('To where?'), door('...the next door.'), v('See you there.')],
  [door('Password?'), v('Knock.'), door('That is not it.'), v('Knock harder.'), v('Close enough.')],
  [v('Room service.'), door('We did not order anything.'), v('Oil change?'), door('...whose oil?'), v('Good question.')],
]
