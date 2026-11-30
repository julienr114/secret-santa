// Ticket 183 (docs/spec/v3/ia-la-doc.md, mockups BrancherIA and
// BrancherIAOutils): the public pages `/ia` and `/ia/outils`. « AI », never
// a brand. The technical names of the tools are not translated.
export default {
  title: 'Connect your AI',
  description:
    'Connect the AI you already use to Under the Tree: it keeps your gift lists and prepares the Secret Santa, and never knows who gives to whom.',
  intro:
    'Your AI can read your lists, add ideas to them, say what you give and prepare a Secret Santa. It goes through your account, with your permission.',
  address: 'The address to give it',
  copy: 'Copy the address',
  copied: 'Address copied',
  protocol: 'Protocol',
  protocolValue: 'MCP, HTTP',
  connection: 'Connection',
  connectionValue: 'OAuth: you say yes here',
  can: 'What it can do',
  canHint: 'You choose when you connect it. Never more than you.',
  never: {
    title: 'What it can never do',
    draw: 'Know who you give to',
    drawText: 'Not even for your own draw.',
    email: 'See an email address',
    emailText: 'Except yours.',
    send: 'Send, invite, draw',
    sendText: 'No email, no invitation, no draw, no change of who sees a list.',
    delete: 'Delete',
    deleteText: 'No list, no event, no account.',
  },
  data: 'Your data',
  dataText:
    'What it reads goes to the company behind your AI. Everything it changes is noted, and you disconnect it in one tap in “My account”, “My AIs”.',
  tools: 'The 18 tools, in detail',
  question: 'A question: {link}',
  more: 'How it works, in detail',
  outils: {
    title: 'The tools of your AI',
    description:
      'The {count} tools your AI can use on Under the Tree: what each one does, what it asks for, and an example.',
    intro:
      'Under the Tree organises gifts for families: shared lists, where everyone ticks what they give without the person knowing, and Secret Santas.',
    intro2:
      'Your AI does there what you would do yourself, in your name, with the permissions you give it. It never knows who gives to whom.',
    words: 'The words',
    list: 'List',
    listText: 'A gift list, with its people and, for each, its lines.',
    line: 'Line',
    lineText:
      'An idea (a text, a link, 0 to 3 stars) or a title that sorts them.',
    claim: 'Tick',
    claimText: 'Say “I give this”. The person does not see it.',
    asks: 'Asks for: ',
    prepares:
      'Your AI prepares, you launch: the invitations and the draw stay with you, in the application.',
    limits: 'The limits',
    limitText:
      'Text of a line: 200 characters. Link: http or https, 2,000 characters. “Right now” and “I avoid”: 300. A size: 40.',
    limitDay:
      'Per day and per AI: 10 ticks, 50 writes, and 50 calls of “Organise” of which 2 events and 2 Secret Santas.',
    limitClaim:
      'No anonymous tick, none for someone else, no gift given by several.',
    limitNever:
      'Never: knowing who you give to, seeing an email address other than yours, sending an email, inviting, sharing, starting a draw, deleting a list, an event or an account.',
    refusals: 'The refusals',
    notFound: 'What the tool looks for does not exist, or you cannot see it.',
    notAllowed: 'Your AI does not have the permission.',
    refused:
      'The application would refuse you too (an idea already taken, the cap of a list), with a sentence that says why.',
    limit: 'The cap of the day is reached.',
    paused: 'The administrator has suspended the AIs.',
  },
  tool: {
    whoami: {
      does: 'Your first name, your language, its permissions.',
      example: '“What can you do?”',
    },
    list_my_lists: {
      does: 'The lists you hold.',
      example: '“Show me my lists.”',
    },
    list_lists_shared_with_me: {
      does: 'The lists of others, through your events.',
      example: '“Which lists can I look at for Christmas?”',
    },
    get_list: {
      does: 'A whole list, and whether each idea is free or taken.',
      example: '“What is left to give to Léo?”',
    },
    list_my_people: {
      does: 'Your relatives: age, sizes, tastes.',
      example: '“What shoe size does Zoé wear?”',
    },
    list_my_events: {
      does: 'Your events and their Secret Santas.',
      example: '“What is the budget at Grandma’s?”',
    },
    list_my_claims: {
      does: 'What you ticked.',
      example: '“What am I giving this year?”',
    },
    add_line: {
      does: 'Adds an idea or a title.',
      example: '“Add a balance bike for Zoé, three stars.”',
    },
    update_line: {
      does: 'Changes the text, the link or the stars.',
      example: '“Put the shop link on the marble run.”',
    },
    remove_line: {
      does: 'Removes a line.',
      example: '“Take the felt pens off my list.”',
    },
    update_profile: {
      does: 'Changes “Right now”, “I avoid”, the sizes.',
      example: '“Note that Léo wears a 31.”',
    },
    claim_idea: {
      does: 'Ticks a free idea in your name. 10 a day.',
      example: '“Say I give the balance bike.”',
    },
    unclaim_idea: {
      does: 'Takes off your tick.',
      example: '“In the end, I am not giving the book.”',
    },
    create_event: {
      does: 'Creates an event, which you organise.',
      example: '“Create Christmas 2027 at Grandma’s, on 25 December.”',
    },
    create_secret_santa: {
      does: 'Creates its Secret Santa. Nothing is sent.',
      example: '“Add a Secret Santa, budget 30 €, with the game.”',
    },
    update_secret_santa: {
      does: 'Changes its settings, before the draw.',
      example: '“Set the budget to 20 €.”',
    },
    add_participants: {
      does: 'Adds members, or new people.',
      example: '“Add Léa, Hugo and Rose.”',
    },
    remove_participant: {
      does: 'Removes a participant, before the draw.',
      example: '“Take Hugo out, he is not coming.”',
    },
  },
};
