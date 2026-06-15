def analyze_report(extracted_data):

    findings = []

    parameter_list = extracted_data.get(
        "parameters",
        []
    )

    for item in parameter_list:

        parameter_name = item.get(
            "parameter",
            ""
        )

        status = item.get(
            "status",
            "unknown"
        ).lower()

        if status == "high":
            findings.append(
                f"{parameter_name} is higher than normal"
            )

        elif status == "low":
            findings.append(
                f"{parameter_name} is lower than normal"
            )

    return findings