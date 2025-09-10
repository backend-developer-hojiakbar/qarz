import { type Loan, LoanStatus } from '../types';

export const calculateDashboardStats = (loans: Loan[], userId: number) => {
  const relevantLoans = loans.filter(loan => 
    loan.status !== LoanStatus.DECLINED && 
    loan.status !== LoanStatus.AWAITING_APPROVAL &&
    (loan.borrower.id === userId || loan.lender?.id === userId)
  );
  
  const calculateTotalInUZS = (filteredLoans: Loan[]): number => {
    return filteredLoans.reduce((sum, loan) => {
      if (loan.currency === 'USD' && loan.exchangeRate) {
        return sum + (loan.amount * loan.exchangeRate);
      }
      return sum + loan.amount;
    }, 0);
  };
  
  const totalLent = calculateTotalInUZS(
    relevantLoans.filter(loan => loan.lender?.id === userId)
  );

  const totalBorrowed = calculateTotalInUZS(
    relevantLoans.filter(loan => loan.borrower.id === userId)
  );

  const activeLoanCount = loans.filter(loan => 
    (loan.status === LoanStatus.ACTIVE || loan.status === LoanStatus.OVERDUE) &&
    (loan.borrower.id === userId || loan.lender?.id === userId)
  ).length;

  const borrowerLoans = loans.filter(loan => loan.borrower.id === userId);
  const paidLoans = borrowerLoans.filter(loan => loan.status === LoanStatus.PAID).length;
  const completedLoans = borrowerLoans.filter(loan => loan.status === LoanStatus.PAID || loan.status === LoanStatus.OVERDUE).length;
  
  const repaymentRate = completedLoans > 0 ? Math.round((paidLoans / completedLoans) * 100) : 100;

  return {
    totalLent,
    totalBorrowed,
    activeLoanCount,
    repaymentRate
  };
};