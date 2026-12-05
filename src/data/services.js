import { Home, RefreshCw, Building2, Briefcase, Users, Layers } from 'lucide-react'

export const services = [
  {
    id: 'first-home-buyers',
    icon: Home,
    title: 'First home buyers',
    short: 'Buy sooner with a smaller deposit, and claim every grant you are entitled to.',
    intro:
      'Your first purchase is where a broker earns their keep. We work out what you can borrow, which government help you qualify for, and which lenders will take a smaller deposit, before you start making offers.',
    points: [
      'Check eligibility for the Australian Government 5% Deposit Scheme (First Home Guarantee), which lets eligible buyers purchase with a 5% deposit and no lenders mortgage insurance',
      'Queensland First Home Owner Grant and transfer duty concessions for eligible purchases',
      'Pre-approval so you can bid at auction or make an offer with confidence',
      'Options for buying with a family guarantee instead of a 20% deposit',
    ],
    goodFor: ['Renters ready to buy', 'Couples saving a deposit', 'New builds and house and land'],
  },
  {
    id: 'refinancing',
    icon: RefreshCw,
    title: 'Refinancing',
    short: 'Stop paying a loyalty tax. Switch lenders or reprice with your current one.',
    intro:
      'Lenders often save their sharpest rates for new customers. We compare your current loan against the market, ask your lender to match it, and only recommend a switch when the numbers stack up after fees and any break costs.',
    points: [
      'Side-by-side comparison of your current rate against lenders on our panel',
      'Break cost and switching fee check for fixed loans before you move',
      'Release equity for renovations, an investment or a deposit for your next home',
      'Roll car loans and credit cards into one lower repayment, with a plan to pay them off',
    ],
    goodFor: ['Loans older than two years', 'Fixed rates rolling off', 'Renovators'],
  },
  {
    id: 'investment-loans',
    icon: Building2,
    title: 'Investment loans',
    short: 'Structure your first or next investment property so the portfolio can keep growing.',
    intro:
      'How an investment loan is set up matters as much as the rate. We look at your borrowing capacity across the whole portfolio and set loans up so they are easier to manage, refinance and grow later.',
    points: [
      'Interest-only and principal and interest options, and when each makes sense',
      'Separate loan splits and offset accounts to keep things clean at tax time',
      'Avoiding cross-securing properties where it would limit you later',
      'Lenders that treat rental income and existing debts more generously',
    ],
    goodFor: ['First investment purchase', 'Growing a portfolio', 'Using equity from your home'],
  },
  {
    id: 'self-employed',
    icon: Briefcase,
    title: 'Self-employed and ABN holders',
    navLabel: 'Self-employed',
    short: 'Banks can be tough on business owners. Specialist lenders often are not.',
    intro:
      'If your income moves around or your tax returns do not tell the whole story, the lender you pick makes all the difference. We know which lenders accept recent BAS, accountant letters or one year of financials.',
    points: [
      'Full-doc loans using one or two years of tax returns',
      'Low-doc and alt-doc options using BAS, bank statements or an accountant’s declaration',
      'Lending for contractors, sole traders, company directors and trusts',
      'Presenting your income the way each lender wants to see it, first time',
    ],
    goodFor: ['Sole traders', 'Company directors', 'Contractors and tradies'],
  },
  {
    id: 'family-guarantee',
    icon: Users,
    title: 'Family guarantee',
    short: 'Use some of your parents’ home equity in place of a full deposit.',
    intro:
      'A family guarantee lets a parent use part of the equity in their home as extra security for your loan. It can mean buying years earlier without paying lenders mortgage insurance. We walk the whole family through the risks and how the guarantee is released later.',
    points: [
      'Limited guarantees that only cover part of the loan, not the whole thing',
      'Clear explanation of the risks for the guarantor before anyone signs',
      'A plan to release the guarantee once you have built enough equity',
      'Lenders that accept guarantees from parents and, in some cases, other family members',
    ],
    goodFor: ['Buyers with steady income but a small deposit', 'Parents wanting to help'],
  },
  {
    id: 'debt-consolidation',
    icon: Layers,
    title: 'Debt consolidation',
    short: 'Turn several high-interest repayments into one manageable payment.',
    intro:
      'Credit cards and personal loans can cost several times more interest than a home loan. Rolling them into your mortgage can cut the monthly cost, but it can also stretch the debt out for decades, so we set it up with a plan to pay it down.',
    points: [
      'A full picture of every debt, its rate and what it really costs you',
      'Splitting consolidated debt so it is paid off faster than the home loan',
      'Comparing a refinance against keeping debts separate',
      'Help closing cards once they are paid out',
    ],
    goodFor: ['Several credit cards or personal loans', 'Tight monthly budgets'],
  },
]
