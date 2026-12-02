// Ticket 183 (docs/spec/v3/ia-la-doc.md, mockups BrancherIA and
// BrancherIAOutils): the public pages `/ia` and `/ia/outils`. « AI », never
// a brand. The technical names of the tools are not translated.
export default {
  title: 'Connect your AI',
  description:
    'Connect the AI you already use to Under the Tree: it keeps your gift lists and prepares the Secret Santa, and never knows who gives to whom.',
  intro:
    'Your AI can read your gift lists, add gift ideas to them, say what you give and prepare a Secret Santa.',
  address: 'The server address',
  copy: 'Copy the address',
  copied: 'Address copied',
  connector: 'Add it as a connector in your AI.',
  needAccount: {
    title: 'You need an account.',
    text: 'Your AI goes through it, with your permission.',
    create: 'Create an account',
    login: 'Log in',
  },
  plugged: {
    title: 'AIs plugged in',
    line: '{perms} · plugged in on {date}',
    none: 'No AI plugged in yet.',
    manage: 'Manage in “My AIs”',
  },
  examples: {
    title: 'Example requests',
    lists: 'Gift lists',
    gifts: 'Gifts',
    santa: 'Secret Santa',
    l1: 'Add a 16-inch bike to Léo’s gift list.',
    l2: 'What shoe size is Zoé?',
    g1: 'What’s left to give to Grandma?',
    g2: 'Say that I’m giving the balance bike.',
    s1: 'Set up the Christmas Secret Santa, budget €30.',
  },
  faq: {
    title: 'Frequently asked questions',
    q0: 'Which AIs does it work with?',
    a0: 'Claude, ChatGPT (in developer mode), Mistral’s Le Chat, and any AI that accepts an MCP connector.',
    q1: 'Do I choose what it is allowed to do?',
    a1: 'Yes, when you plug it in: read, edit, tick for you, organise.',
    q2: 'Can it tick a gift for me?',
    a2: 'Yes, if you allow it. 10 a day at most.',
    q3: 'Can it organise the Secret Santa?',
    a3: 'It prepares it. The draw and the invitations stay with you.',
    q4: 'Will it know who I give to?',
    a4: 'No, never. Not even for your own draw.',
    q5: 'Can it write to my family?',
    a5: 'No. No email, no invitation.',
    q6: 'Can I unplug it?',
    a6: 'Yes, in one tap, in “My AIs”.',
  },
  more: 'How it works, in detail',
  tech: 'Technical documentation',
  question: 'A question: {link}',
  outils: {
    title: 'The MCP server',
    eyebrow: 'Technical documentation',
    address: 'Address',
    protocol: 'Protocol',
    protocolValue: 'MCP, HTTP transport (Streamable HTTP)',
    connection: 'Connection',
    connectionValue:
      'OAuth. Your AI sends you to Under the Tree, you choose the permissions, you say yes. You unplug it in “My account”, “My AIs”.',
    description:
      'The {count} tools your AI can use on Under the Tree: what each one does, what it asks for, and an example.',
    intro:
      'Under the Tree organises gifts for families: shared gift lists, where everyone ticks what they give without the person knowing, and Secret Santas.',
    intro2:
      'Your AI does there what you would do yourself, in your name, with the permissions you give it. It never knows who gives to whom.',
    words: 'The words',
    list: 'Gift list',
    listText:
      'A gift list has people (who it is made for) and, for each, lines. It is a draft, published for the members of its occasions, or open to anyone with the link.',
    line: 'Line',
    lineText:
      'A gift idea (a text, a link, 0 to 3 stars) or a title that sorts them.',
    claim: 'Tick',
    claimText: 'Say “I give this”. The person does not see it.',
    occasion: 'Occasion',
    occasionText:
      'A Christmas, a birthday… (event in the tools). Its members see the gift lists published for it. It can have Secret Santas.',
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
      'Never: knowing who you give to, seeing an email address other than yours, sending an email, inviting, publishing a gift list, starting a draw, deleting a gift list, an event or an account.',
    refusals: 'The refusals',
    notFound: 'What the tool looks for does not exist, or you cannot see it.',
    notAllowed: 'Your AI does not have the permission.',
    refused:
      'The application would refuse you too (a gift idea already taken, the cap of a gift list), with a sentence that says why.',
    limit: 'The cap of the day is reached.',
    paused: 'The administrator has suspended the AIs.',
  },
  tool: {
    whoami: {
      does: 'Your first name, your language, its permissions.',
      example: '“What can you do?”',
    },
    list_my_lists: {
      does: 'The gift lists you hold, from this year and before, and who sees each (draft, the members, anyone with the link).',
      example: '“Show me my gift lists.”',
    },
    list_lists_shared_with_me: {
      does: 'The gift lists of others, through your occasions.',
      example: '“Which gift lists can I look at for Christmas?”',
    },
    get_list: {
      does: 'A whole gift list, and whether each gift idea is free or taken.',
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
      does: 'Adds a gift idea or a title.',
      example: '“Add a balance bike for Zoé, three stars.”',
    },
    update_line: {
      does: 'Changes the text, the link or the stars.',
      example: '“Put the shop link on the marble run.”',
    },
    remove_line: {
      does: 'Removes a line.',
      example: '“Take the felt pens off my gift list.”',
    },
    update_profile: {
      does: 'Changes “Right now”, “I avoid”, the sizes.',
      example: '“Note that Léo wears a 31.”',
    },
    claim_idea: {
      does: 'Ticks a free gift idea in your name. 10 a day.',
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
