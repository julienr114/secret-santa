// Ticket 132: reporting a page, the administrator's decisions, the emails
// that say why, the usage rules. Texts to be read by Julien before the
// public pages go out: this is not legal advice.
import type fr from '../fr/moderation';
import type { Dict } from '../../types';

export default {
  report: {
    title: 'Report this page',
    contextList: 'The gift list “{name}”',
    contextParty: 'The event “{name}”',
    intro: 'Tell us what is wrong. A person reads every report.',
    reasonLabel: 'What is wrong',
    reasons: {
      illegal: 'Illegal content',
      harassment: 'Harassment, insults',
      privacy: 'Information about me or a child, without consent',
      scam: 'A scam, advertising',
      other: 'Something else',
    },
    message: 'A few words (optional)',
    messageHint: 'Read only by the administrator of the app.',
    email: 'Your email address (optional)',
    emailPlaceholder: 'to get the answer',
    emailHint:
      'It is used to answer you, nothing else. Whoever wrote the page does not see it, and does not know who reported.',
    send: 'Send the report',
    rules: 'The usage rules',
    foot: 'Report',
    doneTitle: 'Report received',
    done: 'Thank you. The administrator reads it and decides: leave it, make the page unreachable, or suspend the account.',
    doneAck:
      'You left your address: you will get an acknowledgement, then the decision.',
    danger:
      'In case of immediate danger, do not wait for our answer: call 17, or 112.',
  },
  admin: {
    title: 'Reports',
    intro: 'Latest first. Nothing is erased on a simple report.',
    open: 'To handle',
    done: 'Handled',
    none: 'No report.',
    footer: 'Kept a year, with the decision taken.',
    fresh: 'New',
    count: '{count} reports',
    others: '{count} other reports of the same account',
    kindList: 'Gift list “{name}”',
    kindParty: 'Event “{name}”',
    when: '{reason} · {date}',
    status: {
      closed: 'Closed',
      link_stopped: 'Link stopped',
      emails_cut: 'Emails cut',
      account_suspended: 'Account suspended',
      list_deleted: 'Gift list deleted',
    },
    sentence: 'Report · {date}',
    reported: 'What is reported',
    withReply:
      'By someone who left an address: an answer will be sent to them.',
    withoutReply: 'By someone who left no address.',
    page: 'The page',
    heldBy: 'Held by {name}',
    ownerMeta: 'Account created on {date} · {history}',
    noHistory: 'no report before',
    history: '{count} reports before',
    ownerGone: 'Account deleted',
    viewList: 'See the gift list as the link shows it',
    decision: 'Your decision',
    decisions: {
      close: 'Close: nothing to remove',
      stop_link: 'Stop the public link of this gift list',
      cut_emails: 'Cut the emails of this event',
      suspend: 'Suspend the account of {name}',
      delete_list: 'Delete the gift list',
    },
    reasonLabel: 'The reason, sent to {name}',
    reasonHint:
      '{name} gets the reason, the rule concerned and how to contest. Never the name of who reported.',
    submit: {
      close: 'Close',
      stop_link: 'Stop the link and tell them',
      cut_emails: 'Cut the emails and tell them',
      suspend: 'Suspend the account and tell them',
      delete_list: 'Delete the gift list and tell them',
    },
    reversible:
      'Nothing is erased: the gift list stays with its author, its link no longer works. You can take it back.',
    irreversible:
      'The gift list, its gift ideas and its ticks will be lost for everyone, with no way back. Those who hold it will get an email.',
    reversibleParty:
      'Nothing is erased: the event stays, its organisers no longer send emails. You can take it back.',
    decidedOn: 'Decided on {date}: {status}',
    reopen: 'Take the decision back',
    saved: 'Decision saved',
    reopened: 'Report reopened',
    noContact:
      'Without a contact address in the configuration, the email says why but not how to contest.',
  },
  rules: {
    illegal: {
      title: 'Nothing illegal',
      text: 'No threats, no hateful content, nothing the law forbids.',
    },
    harassment: {
      title: 'No harassment',
      text: 'Do not add someone to annoy them, do not write anything hurtful.',
    },
    others: {
      title: 'No information about someone else without their consent',
      text: 'A first name is enough. For a child, one of their parents decides.',
    },
    advertising: {
      title: 'No advertising or soliciting',
      text: 'The app is not a tool for sending emails. Safeguards are in place: three Secret Santas at a time per account, 30 members per event. Every recipient can refuse emails in one click, or report a message.',
    },
    sensitive: {
      title: 'No sensitive data',
      text: 'Health, opinions, religion: none of that belongs in a gift list.',
    },
    other: {
      title: 'The usage rules',
      text: 'What the app does not accept.',
    },
  },
  email: {
    greeting: 'Hello {name},',
    greetingNoName: 'Hello,',
    subject: {
      stop_link: 'The public link of your gift list “{name}” was stopped',
      cut_emails: 'The emails of your event “{name}” are cut',
      suspend: 'Your Under the Tree account was suspended',
    },
    intro: {
      stop_link:
        'After a report, the administrator of Under the Tree stopped the public link of your gift list “{name}”.',
      cut_emails:
        'After a report, the administrator of Under the Tree cut the emails of your event “{name}”.',
      suspend:
        'After a report, the administrator of Under the Tree suspended your account.',
    },
    reason: 'The reason: {reason}',
    rule: 'The rule: “{rule}” (the usage rules: {link}).',
    ruleNoLink: 'The rule: “{rule}”.',
    change: {
      stop_link:
        'What changes: the link of the gift list no longer works. The gift list, its gift ideas and its ticks are still yours. Nothing is erased.',
      cut_emails:
        'What changes: the emails the organisers send from this event no longer go out. The event and its data are still there. Nothing is erased.',
      suspend:
        'What changes: you can no longer log in. Your data is still there. Nothing is erased.',
    },
    reopen: 'To get it back: remove what is wrong, then reply to this email.',
    contest:
      'You disagree? Reply to this email and explain why: a person will read the decision again.',
    signature: 'Under the Tree',
    ack: {
      subject: 'We received your report',
      body: 'Thank you: your report arrived. The administrator of Under the Tree reads it and decides. You will get the decision at this address.',
    },
    answer: {
      subject: 'What was decided after your report',
      close:
        'The administrator read your report and found nothing to remove. It is closed.',
      stop_link:
        'The administrator read your report and stopped the public link of the page.',
      cut_emails:
        'The administrator read your report and cut the emails of the event.',
      suspend:
        'The administrator read your report and suspended the account of its author.',
      delete_list:
        'The administrator read your report and deleted the gift list.',
      thanks: 'Thank you for letting us know.',
    },
  },
  sharing: {
    stopped: 'Public link stopped',
    stoppedBy: 'Stopped by the administrator',
    rules: 'The usage rules',
    contest: 'Contest',
  },
  usage: {
    title: 'The usage rules',
    intro:
      'Under the Tree is for organising gift draws and keeping gift lists, between people who know each other. It is free, without advertising.',
    not: 'What does not belong here',
    emails: 'Email addresses',
    emailsText:
      'Only add people you know and who expect it. Anyone can refuse emails, in one click, at the foot of any of them.',
    wrong: 'If something is wrong',
    wrongText:
      'Every page opened by a link has a “Report” link. I read every report myself. Depending on the case, I leave the page, make it inaccessible or suspend the account. The person who wrote it gets the reason and can appeal.',
    wrongNobody:
      'I don’t read your gift lists or your Secret Santas to watch over them: I only act on a report.',
    owe: 'What the app owes you, and does not',
    oweText:
      'I do my best to keep the app working and available. But like any online service, it can go down, change or stop. If that happens, I’ll do what I can to warn you and let you get your data back.',
    age: 'Children',
    ageText:
      'You can create an account on your own from age 15. A child’s profile is created and kept by one of their parents, who is responsible for it.',
    write: 'Write to us',
    writeText: 'One address, for everything: {address}',
    data: 'Your data, in plain words',
    legal: 'Legal notice',
    updated: 'Updated on 26 November 2026.',
  },
  signup: {
    accept: 'By creating your account, you accept {link}.',
    rules: 'the usage rules',
  },
} satisfies Dict<typeof fr>;
