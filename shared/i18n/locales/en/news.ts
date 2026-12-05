// “What’s new” (ticket 120, V3QuoiDeNeuf). Never who asks for ideas.
export default {
  count: { one: '{count} new thing', other: '{count} new things' },
  clearAll: 'Clear all',
  clear: 'Clear',
  clearLine: 'Clear: {text}',
  cleared: { one: '{count} update cleared', other: '{count} updates cleared' },
  empty: 'Nothing new for now.',
  today: 'Today, {time}',
  yesterday: 'Yesterday, {time}',
  close: 'Close',
  settings: {
    title: 'Notify me',
    byEmail: 'By email',
    summary: 'A summary in the morning',
    summaryHint: 'Just one email, with what you haven’t seen yet.',
    instant: 'Right away',
    instantHint: 'An email for each piece of news.',
    none: 'No email',
    noneHint: 'Except to log in.',
    noneDiffers:
      'An organiser can still write to you themselves. To receive nothing at all, even from them: “Stop receiving emails”, at the bottom of every email.',
    blocked:
      'You asked to stop receiving emails from Under the Tree: none reach you, except to log in.',
    unblock: 'Receive emails again',
    following: 'What I follow',
    wholeList: 'The whole gift list',
    unfollow: 'Stop following',
    unfollowList: 'Stop following {title}',
    urgent: 'What’s urgent',
    urgentText:
      'Your envelope is waiting, an invitation, someone asking you for gift ideas: those emails go right away, even with the summary. On a phone where notifications are on, they arrive there, and not by email.',
  },
  kind: {
    santa_deleted: 'The Secret Santa was deleted',
    list_deleted: 'The gift list was deleted',
    party_deleted: 'The event was deleted',
    envelope: 'The draw is done: your envelope is waiting',
    hint_request: 'Someone is asking you for gift ideas',
    hint_requestDraft:
      'Someone is asking you for gift ideas. Your gift list is a draft: no one can see it. Publish it for whoever drew you.',
    list_invite: '{name} invites you to hold their gift list',
    reminder:
      'The big day is near, and not everyone has found out who they drew',
    new_ideas: '{name} added gift ideas to their gift list',
    new_ideasCount: {
      one: '{count} more gift idea on the gift list',
      other: '{count} more gift ideas on the gift list',
    },
    receiver_ideas: 'New gift ideas are waiting for you',
    ticked: {
      one: '{count} gift was ticked on your gift list',
      other: '{count} gifts were ticked on your gift list',
    },
    tickedOthers: {
      one: '{count} more gift was ticked on your gift list',
      other: '{count} more gifts were ticked on your gift list',
    },
    joined_gift: '{name} joins your shared gift: {detail}',
    revealed: 'The draw is revealed: who gave to whom',
    palmares: 'The awards of the game are here',
    joined: '{name} signed up with the link',
    joinedIn: '{name} signed up with the link ({detail})',
    wrong_link: 'Someone other than {name} opened their link',
    all_viewed: 'Everyone has found out who they drew',
    santa_added: '{name} added you to the Secret Santa',
    game_open: 'The game: your turn',
    list_shared: '{name} published their gift list for you',
    followed_ideas: {
      one: '{count} new gift idea for {name}',
      other: '{count} new gift ideas for {name}',
    },
    followed_ideasOthers: {
      one: '{count} more new gift idea for {name}',
      other: '{count} more new gift ideas for {name}',
    },
    followed_ideasList: {
      one: '{count} new gift idea on the gift list',
      other: '{count} new gift ideas on the gift list',
    },
    followed_ideasListOthers: {
      one: '{count} more new gift idea on the gift list',
      other: '{count} more new gift ideas on the gift list',
    },
    followed_person: '{name} is on the gift list',
    link_stopped: 'The public link of “{name}” was stopped',
  },
};
