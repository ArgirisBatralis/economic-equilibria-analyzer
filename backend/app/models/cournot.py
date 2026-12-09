def solve_cournot(a, b, c1, c2):
    if b == 0:
        raise ValueError("Invalid parameter: b cannot be zero")

    q1 = (a - 2 * c1 + c2) / (3 * b)
    q2 = (a - 2 * c2 + c1) / (3 * b)

    q1 = max(q1, 0)
    q2 = max(q2, 0)

    total_quantity = q1 + q2
    price = a - b * total_quantity

    profit1 = (price - c1) * q1
    profit2 = (price - c2) * q2

    # Cap the chart range so extreme inputs cannot build a giant list.
    max_q = min(max(100, int(total_quantity * 2) + 10), 1000)

    q_values = list(range(0, max_q + 1))

    firm1_reaction = [
        max((a - c1 - b * q2_value) / (2 * b), 0)
        for q2_value in q_values
    ]

    firm2_reaction = [
        max((a - c2 - b * q1_value) / (2 * b), 0)
        for q1_value in q_values
    ]

    return {
        "q1": round(q1, 4),
        "q2": round(q2, 4),
        "total_quantity": round(total_quantity, 4),
        "price": round(price, 4),
        "profit1": round(profit1, 4),
        "profit2": round(profit2, 4),
        "q_values": q_values,
        "firm1_reaction": [round(value, 4) for value in firm1_reaction],
        "firm2_reaction": [round(value, 4) for value in firm2_reaction],
    }