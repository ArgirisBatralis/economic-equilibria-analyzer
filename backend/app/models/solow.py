def solve_solow(A, alpha, s, delta, k0, periods):
    if not 0 < alpha < 1:
        raise ValueError("alpha must be between 0 and 1")

    if not 0 < s < 1:
        raise ValueError("s must be between 0 and 1")

    if not 0 < delta < 1:
        raise ValueError("delta must be between 0 and 1")

    if periods <= 0:
        raise ValueError("periods must be positive")

    k_values = [k0]
    y_values = [A * (k0 ** alpha)]

    for _ in range(periods):
        current_k = k_values[-1]
        output = A * (current_k ** alpha)
        next_k = s * output + (1 - delta) * current_k

        k_values.append(next_k)
        y_values.append(A * (next_k ** alpha))

    steady_state_k = ((s * A) / delta) ** (1 / (1 - alpha))
    steady_state_y = A * (steady_state_k ** alpha)

    time = list(range(0, periods + 1))

    return {
        "steady_state_k": round(steady_state_k, 4),
        "steady_state_y": round(steady_state_y, 4),
        "time": time,
        "capital": [round(value, 4) for value in k_values],
        "output": [round(value, 4) for value in y_values],
    }