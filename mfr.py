from mfr_lib import convert_rough_draft_to_mfr, SignerBlock, MFR_PDF_Builder
import os


# ==============================================================================
# 5. EXECUTION
# ==============================================================================
if __name__ == "__main__":
    # Actual unpolished rough notes
    USER_SCENARIO = ""
    with open("./rough.txt", "r") as file:
        USER_SCENARIO = file.read()


    # Image seal paths (Aspect ratio preserved)
    LEFT_SEAL = "DAF_Stamp.png"
    RIGHT_SEAL = "CS07_Stamp.png"

    # Signers configured strictly in Python
    SIGNERS = [
        SignerBlock(
            name="Elijah Sakamoto",
            rank_branch="C2C, USAF",
            duty_title="C/Sq First Sergeant, Cadet Squadron 07",
            org_line="United States Air Force Academy",
            include_digital_cac_box=False
        ),
        SignerBlock(
            name="Tiffany A. Hatcher",
            rank_branch="Maj, USAF",
            duty_title="Interim Commander, Cadet Squadron 07",
            org_line="United States Air Force Academy",
            include_digital_cac_box=False
        )
    ]

    print("Transforming rough draft into Tongue & Quill format...")
    mfr_body = convert_rough_draft_to_mfr(USER_SCENARIO)

    print("Rendering letter-sized PDF...")
    builder = MFR_PDF_Builder(
        org_title="DEPARTMENT OF THE AIR FORCE",
        unit_line1="CADET SQUADRON SEVEN",
        unit_line2="USAF ACADEMY COLORADO",
        left_seal_path=LEFT_SEAL if os.path.exists(LEFT_SEAL) else None,
        right_seal_path=RIGHT_SEAL if os.path.exists(RIGHT_SEAL) else None,
    )

    builder.build_pdf(
        content=mfr_body,
        signers=SIGNERS,
        output_pdf_path="CS07_Bedrest_Policy.pdf"
    )