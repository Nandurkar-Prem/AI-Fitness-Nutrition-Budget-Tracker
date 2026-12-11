
package com.prem.fitnessbudget.expense.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.prem.fitnessbudget.budget.entity.Budget;
import com.prem.fitnessbudget.expense.enums.ExpenseCategoryType;
import com.prem.fitnessbudget.expense.enums.PaymentMethod;
import com.prem.fitnessbudget.user.entity.User;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "expenses",
        indexes = {
                @Index(
                        name = "idx_expenses_user_date",
                        columnList = "user_id, expense_date"
                ),
                @Index(
                        name = "idx_expenses_user_category",
                        columnList = "user_id, category"
                ),
                @Index(
                        name = "idx_expenses_budget_id",
                        columnList = "budget_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class Expense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Expense owner
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "user_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_expense_user")
    )
    private User user;

    // Optional Budget association
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "budget_id",
            foreignKey = @ForeignKey(name = "fk_expense_budget")
    )
    private Budget budget;

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false, length = 40)
    private ExpenseCategoryType category;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(length = 500)
    private String description;

    @Column(
            nullable = false,
            precision = 12,
            scale = 2
    )
    private BigDecimal amount;

    @Column(nullable = false, length = 3)
    private String currency;

    @Column(name = "expense_date", nullable = false)
    private LocalDate expenseDate;

    @Column(length = 150)
    private String merchant;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", length = 30)
    private PaymentMethod paymentMethod;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

}
