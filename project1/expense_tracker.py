expensesList = []  # list of expenses as dictionaries
print("Welcome to Expense Tracker : Kharcha kam kiya karo ")

while True:
    print("\n====MENU====")
    print("1. Add Expense")
    print("2. View All Expense")
    print("3. View Total Expense")
    print("4. Exit")

    choice = int(input("Please Enter Your Choice: "))

    # 1. Add Expense
    if choice == 1:
        date = input("Enter the Date (DD/MM/YYYY): ")
        category = input("Enter Category (food, travel, groceries etc.): ")
        description = input("Details of Expense: ")
        amount = float(input("Enter the amount: "))

        expense = {
            "date": date,
            "category": category,
            "description": description,
            "amount": amount
        }

        expensesList.append(expense)
        print("Expense is added successfully!")

    # 2. View All Expense
    elif choice == 2:
        if len(expensesList) == 0:
            print("No Expenses Added.")
        else:
            print("====Your Expenses====")
            count = 1
            for eachexpense in expensesList:
                print(f"Expense number {count} -> {eachexpense['date']}, {eachexpense['category']}, {eachexpense['description']}, {eachexpense['amount']}")
                count += 1

    # 3. View Total Spending
    elif choice == 3:
        total = sum(eachexpense["amount"] for eachexpense in expensesList)
        print("\nTotal Expenses =", total)

    # 4. Exit
    elif choice == 4:
        print("Thank You")
        break

    else:
        print("INVALID CHOICE. TRY AGAIN")

    